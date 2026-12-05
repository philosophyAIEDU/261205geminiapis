/**
 * 실시간 세션 공통 훅 (Live / Translate)
 * - 확인 → 임시 토큰 발급 → WebSocket 연결 → setupComplete 후 마이크 시작
 * - 세션 타이머(기본 60초, +60초 연장, 상한 = min(사용자 상한, 공식 상한))
 * - 종료·시간 만료·페이지 이탈·언마운트 시 마이크/카메라/소켓/오디오 모두 해제
 * 🔴 자동 재연결·자동 재요청 없음
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeOptions } from '../services/liveSetup';
import { requestLiveToken } from '../services/authService';
import { RealtimeSession, type Transcript } from '../services/realtimeSession';
import { FrameSender, MicCapture, PcmPlayer } from '../services/audioIO';
import { LIVE_VIDEO } from '../config/audio';
import { ApiError, describeCloseCode, friendly, kindFromMediaError, type FriendlyError } from '../utils/errorMapper';
import { useSettings } from '../contexts/SettingsContext';
import { useApiKey } from '../contexts/ApiKeyContext';

export type SessionStatus = 'idle' | 'token' | 'connecting' | 'live' | 'ended' | 'error';

export interface TranscriptEntry {
  id: number;
  role: 'user' | 'ai' | 'system';
  text: string;
  final: boolean;
  languageCode?: string;
  at: Date;
}

/** 공식 세션 상한(초): 오디오 연결 약 10분, 오디오+영상 2분 */
export const OFFICIAL_CAP = { audio: 600, video: 120 } as const;

/** 자막 조각을 이어 붙이는 순수 함수 (테스트 대상) */
export function appendTranscript(list: TranscriptEntry[], role: 'user' | 'ai', t: Transcript, nextId: () => number): TranscriptEntry[] {
  // 입력·출력 자막이 번갈아 도착해도(통역) 같은 화자의 열린 줄에 이어 붙임
  const open = [...list].reverse().find((e) => e.role === role && !e.final);
  if (open) {
    return list.map((e) => (e === open ? { ...e, text: e.text + t.text, final: t.finished, languageCode: t.languageCode ?? e.languageCode } : e));
  }
  if (!t.text.trim()) return list;
  return [...list, { id: nextId(), role, text: t.text, final: t.finished, languageCode: t.languageCode, at: new Date() }];
}

export function closeAll(list: TranscriptEntry[]): TranscriptEntry[] {
  return list.some((e) => !e.final) ? list.map((e) => (e.final ? e : { ...e, final: true })) : list;
}

export function useRealtimeSession(lab: 'live' | 'translate') {
  const { limits, addRequests, canRequest } = useSettings();
  const { reportStatus } = useApiKey();
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [error, setError] = useState<FriendlyError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [remaining, setRemaining] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [muted, setMutedState] = useState(false);
  const [video, setVideo] = useState<{ kind: 'camera' | 'screen'; stream: MediaStream } | null>(null);
  const [cap, setCap] = useState<number>(OFFICIAL_CAP.audio);

  const sessionRef = useRef<RealtimeSession | null>(null);
  const micRef = useRef<MicCapture | null>(null);
  const playerRef = useRef<PcmPlayer | null>(null);
  const frameRef = useRef<FrameSender | null>(null);
  const timerRef = useRef<number | null>(null);
  const idRef = useRef(0);
  const deadlineRef = useRef(0);
  const startedRef = useRef(0);
  const nextId = () => ++idRef.current;

  const releaseMedia = useCallback(() => {
    if (timerRef.current != null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    micRef.current?.stop();
    micRef.current = null;
    frameRef.current?.stop();
    frameRef.current = null;
    playerRef.current?.close();
    playerRef.current = null;
    setVideo(null);
    setLevel(0);
    setAiSpeaking(false);
  }, []);

  const stop = useCallback(
    (why?: 'timeout' | 'user' | 'error') => {
      const s = sessionRef.current;
      sessionRef.current = null;
      s?.close();
      releaseMedia();
      setTranscripts((l) => closeAll(l));
      if (why === 'timeout') setError(friendly('TIMEOUT_SESSION'));
      setStatus((st) => (why === 'error' ? 'error' : st === 'idle' ? 'idle' : 'ended'));
    },
    [releaseMedia],
  );

  // 언마운트·페이지 이탈 시 정리
  useEffect(() => {
    const onHide = () => stop('user');
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      stop('user');
    };
  }, [stop]);

  const startTimer = (sec: number) => {
    startedRef.current = Date.now();
    deadlineRef.current = Date.now() + sec * 1000;
    setRemaining(sec);
    setElapsed(0);
    timerRef.current = window.setInterval(() => {
      const left = Math.max(0, Math.round((deadlineRef.current - Date.now()) / 1000));
      setRemaining(left);
      setElapsed(Math.round((Date.now() - startedRef.current) / 1000));
      if (left <= 0) stop('timeout');
    }, 250);
  };

  /** +60초 연장 (상한 내에서) */
  const extend = useCallback(
    (sec = 60) => {
      const usedSec = (Date.now() - startedRef.current) / 1000;
      const maxTotal = Math.min(cap, limits.maxSessionSec);
      const currentTotal = (deadlineRef.current - startedRef.current) / 1000;
      const nextTotal = Math.min(maxTotal, currentTotal + sec);
      if (nextTotal <= currentTotal) return false;
      deadlineRef.current = startedRef.current + nextTotal * 1000;
      setRemaining(Math.round(nextTotal - usedSec));
      return true;
    },
    [cap, limits.maxSessionSec],
  );

  const canExtend = status === 'live' && (deadlineRef.current - startedRef.current) / 1000 < Math.min(cap, limits.maxSessionSec);

  const start = useCallback(
    async (apiKey: string, options: RealtimeOptions) => {
      if (!canRequest(lab)) {
        setError(friendly('QUOTA', 'SITE_LIMIT', '이 탭에서 정한 요청 한도에 도달했습니다.'));
        setStatus('error');
        return;
      }
      if (typeof WebSocket === 'undefined' || typeof AudioWorkletNode === 'undefined') {
        setError(friendly('BROWSER_UNSUPPORTED'));
        setStatus('error');
        return;
      }
      setError(null);
      setNotice(null);
      setTranscripts([]);
      setCap(OFFICIAL_CAP.audio);
      setStatus('token');
      let token;
      try {
        token = await requestLiveToken(apiKey, options);
      } catch (e) {
        const fe = e instanceof ApiError ? e.friendlyError : friendly('NETWORK');
        if (fe.kind === 'PERMISSION') reportStatus(lab, 'PERMISSION_REQUIRED');
        if (fe.kind === 'QUOTA') reportStatus(lab, 'QUOTA_EXCEEDED');
        setError(fe);
        setStatus('error');
        return;
      }
      addRequests(lab);
      setStatus('connecting');
      const player = new PcmPlayer();
      try {
        await player.init();
      } catch {
        setError(friendly('BROWSER_UNSUPPORTED', 'AUDIO_CONTEXT'));
        setStatus('error');
        return;
      }
      playerRef.current = player;
      let speakingTimer: number | null = null;
      const session = new RealtimeSession({
        onSetupComplete: async () => {
          reportStatus(lab, 'AVAILABLE');
          const mic = new MicCapture();
          micRef.current = mic;
          try {
            await mic.start(
              (b64) => sessionRef.current?.sendAudio(b64),
              (v) => setLevel(v),
            );
          } catch (e) {
            setError(friendly(kindFromMediaError(e), (e as Error)?.name));
            stop('error');
            return;
          }
          setStatus('live');
          startTimer(Math.min(limits.defaultSessionSec, limits.maxSessionSec, OFFICIAL_CAP.audio));
        },
        onAudio: (b64) => {
          playerRef.current?.enqueue(b64);
          setAiSpeaking(true);
          if (speakingTimer) window.clearTimeout(speakingTimer);
          speakingTimer = window.setTimeout(() => setAiSpeaking(false), 600);
        },
        onInputTranscript: (t) => setTranscripts((l) => appendTranscript(l, 'user', t, nextId)),
        onOutputTranscript: (t) => setTranscripts((l) => appendTranscript(l, 'ai', t, nextId)),
        onInterrupted: () => {
          playerRef.current?.interrupt();
          setAiSpeaking(false);
        },
        onTurnComplete: () => setTranscripts((l) => closeAll(l)),
        onGoAway: () => setNotice('Google 서버가 곧 연결을 종료한다고 알렸습니다. 필요하면 새 세션을 시작해 주세요.'),
        onError: () => setError(friendly('WS_CLOSED', 'WS_ERROR')),
        onClose: (code, reason) => {
          if (reason === 'user') return;
          if (sessionRef.current) {
            sessionRef.current = null;
            releaseMedia();
            setTranscripts((l) => closeAll(l));
            setError(friendly('WS_CLOSED', `WS_${code}`, describeCloseCode(code)));
            setStatus('ended');
          }
        },
      });
      sessionRef.current = session;
      session.connect(token.token, token.setup);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lab, canRequest, addRequests, reportStatus, limits.defaultSessionSec, limits.maxSessionSec, releaseMedia, stop],
  );

  const setMuted = useCallback((m: boolean) => {
    if (micRef.current) micRef.current.muted = m;
    setMutedState(m);
  }, []);

  const sendText = useCallback((text: string) => {
    if (!sessionRef.current?.open || !text.trim()) return false;
    sessionRef.current.sendText(text.trim());
    setTranscripts((l) => [...closeAll(l), { id: nextId(), role: 'user', text: text.trim(), final: true, at: new Date() }]);
    return true;
  }, []);

  /** 카메라·화면 공유 시작 — 공식 상한(오디오+영상 2분)이 적용됨 */
  const startVideo = useCallback(
    async (kind: 'camera' | 'screen') => {
      if (!sessionRef.current?.open) return;
      const used = (Date.now() - startedRef.current) / 1000;
      if (used >= OFFICIAL_CAP.video - 5) {
        setNotice('영상이 포함된 세션은 공식적으로 최대 2분입니다. 이미 2분 가까이 지나 영상을 켤 수 없습니다. 새 세션에서 처음부터 켜 주세요.');
        return;
      }
      frameRef.current?.stop();
      const fs = new FrameSender();
      try {
        const spec = kind === 'camera' ? LIVE_VIDEO.camera : LIVE_VIDEO.screen;
        const stream = await fs.start(kind, spec, LIVE_VIDEO.maxFps, (b64) => sessionRef.current?.sendVideoFrame(b64), () => {
          frameRef.current?.stop();
          frameRef.current = null;
          setVideo(null);
        });
        frameRef.current = fs;
        setVideo({ kind, stream });
        setCap(OFFICIAL_CAP.video);
        // 남은 시간이 영상 상한을 넘으면 줄임
        const maxDeadline = startedRef.current + OFFICIAL_CAP.video * 1000;
        if (deadlineRef.current > maxDeadline) {
          deadlineRef.current = maxDeadline;
          setNotice('영상이 켜져 이번 세션은 공식 상한인 2분에 맞춰 종료됩니다.');
        }
      } catch (e) {
        const k = kindFromMediaError(e, kind === 'screen');
        if (k === 'SCREEN_CANCELLED') setNotice('화면 공유가 취소되었습니다. 대화는 계속됩니다.');
        else setError(friendly(k, (e as Error)?.name));
      }
    },
    [],
  );

  const stopVideo = useCallback(() => {
    frameRef.current?.stop();
    frameRef.current = null;
    setVideo(null);
  }, []);

  const clearTranscripts = useCallback(() => setTranscripts([]), []);

  return {
    status,
    error,
    notice,
    transcripts,
    remaining,
    elapsed,
    level,
    aiSpeaking,
    muted,
    video,
    canExtend,
    start,
    stop,
    extend,
    setMuted,
    sendText,
    startVideo,
    stopVideo,
    clearTranscripts,
    setVolume: (v: number) => playerRef.current?.setVolume(v),
  };
}
