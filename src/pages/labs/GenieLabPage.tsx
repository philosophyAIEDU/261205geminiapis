import { useLocation } from 'react-router-dom';
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ImagePlus, Maximize2, Minimize2, Play, Plus, Sparkles, Square, X } from 'lucide-react';
import { LabShell, type LabContext } from '../../components/lab/LabShell';
import { ErrorNotice } from '../../components/common/ErrorNotice';
import { Notice } from '../../components/common/ui';
import { Term } from '../../components/common/Term';
import { SiteCalcLabel } from '../../components/common/badges';
import { mmss } from '../../components/audio/SessionBar';
import { useConfirmRun } from '../../hooks/useConfirmRun';
import { useSettings } from '../../contexts/SettingsContext';
import { useApiKey } from '../../contexts/ApiKeyContext';
import { requestGenieToken } from '../../services/authService';
import { GenieSession, KEY_MAP, prepareReferenceImage, type GenieKey, type GenieTransport } from '../../services/genieService';
import { GENIE_SCENARIOS, promptWarnings } from '../../data/genieScenarios';
import { GENIE_MEDIA } from '../../config/audio';
import { CAPABILITIES } from '../../config/capabilities';
import { estimateRealtimeCostUsd, formatUsd } from '../../config/pricing';
import { ApiError, friendly, sanitizeCloseReason, type FriendlyError } from '../../utils/errorMapper';

type Status = 'idle' | 'token' | 'connecting' | 'generating' | 'live' | 'ending' | 'ended' | 'error';
const STATUS_TEXT: Record<Status, string> = {
  idle: '대기 중',
  token: '세계 세션 만드는 중…',
  connecting: 'Google에 연결 중…',
  generating: '첫 장면을 그리는 중… (보통 5~9초)',
  live: '탐색 중 — 영상을 클릭한 뒤 W·A·S·D와 방향키로 움직이세요',
  ending: '종료 신호 보내는 중…',
  ended: '세션 종료됨(과금 중단 신호 전송)',
  error: '오류로 중단됨',
};
const OFFICIAL_MAX = CAPABILITIES.genie.maxSessionSec?.value ?? 120;

function PadButton({ k, label, icon, session }: { k: GenieKey; label: string; icon: React.ReactNode; session: GenieSession | null }) {
  const down = (e: PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    session?.keyDown(k);
  };
  const up = () => session?.keyUp(k);
  return (
    <button type="button" aria-label={label} className="btn-secondary h-14 w-14 touch-none select-none p-0" onPointerDown={down} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      {icon}
    </button>
  );
}

function GenieLab({ ctx }: { ctx: LabContext }) {
  const id = useId();
  const { limits, addRequests, canRequest } = useSettings();
  const { reportStatus } = useApiKey();
  const { confirm, dialog } = useConfirmRun('genie');
  const loc = useLocation();
  const presetFromState = (loc.state as { genieScenarioId?: string } | null)?.genieScenarioId;
  const [scenarioId, setScenarioId] = useState(GENIE_SCENARIOS.find((g) => g.id === presetFromState)?.id ?? GENIE_SCENARIOS[0].id);
  const scenario = GENIE_SCENARIOS.find((s) => s.id === scenarioId) ?? GENIE_SCENARIOS[0];
  const [prompt, setPrompt] = useState(scenario.prompt);
  const [transportPref, setTransportPref] = useState<GenieTransport>('webrtc');
  const [refImg, setRefImg] = useState<{ data: string; mime_type: 'image/jpeg'; bytes: number; url: string } | null>(null);
  const [refErr, setRefErr] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<FriendlyError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [focused, setFocused] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const fullscreenSupported = typeof document !== 'undefined' && !!document.fullscreenEnabled;
  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === stageRef.current && !!stageRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  /** 세계 화면 전체 화면 전환 — 키보드 조작이 계속되도록 화면 요소 자체를 확대하고 포커스를 유지 */
  const toggleFullscreen = useCallback(async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await el.requestFullscreen();
        el.focus();
      }
    } catch {
      setNotice('이 브라우저에서는 전체 화면을 열 수 없습니다.');
    }
  }, []);
  const [impulseText, setImpulseText] = useState('');
  const [activeTransport, setActiveTransport] = useState<GenieTransport>('webrtc');
  const sessionRef = useRef<GenieSession | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const deadlineRef = useRef(0);
  const [, force] = useState(0);
  const busy = status === 'token' || status === 'connecting' || status === 'generating' || status === 'live' || status === 'ending';
  const warnings = promptWarnings(prompt);
  const sessionCap = Math.min(OFFICIAL_MAX, limits.maxSessionSec);
  const startSec = Math.min(limits.defaultSessionSec, sessionCap);

  const stopTimer = () => {
    if (timerRef.current != null) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const end = useCallback(async (why: 'user' | 'timeout' | 'unload' = 'user') => {
    const s = sessionRef.current;
    stopTimer();
    if (!s) return;
    if (why === 'timeout') setError(friendly('TIMEOUT_SESSION'));
    setStatus('ending');
    await s.end();
  }, []);

  useEffect(() => {
    const onHide = () => void end('unload');
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      void end('unload');
    };
  }, [end]);

  const startTimer = () => {
    startRef.current = Date.now();
    deadlineRef.current = Date.now() + startSec * 1000;
    setRemaining(startSec);
    timerRef.current = window.setInterval(() => {
      const left = Math.max(0, Math.round((deadlineRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) void end('timeout');
    }, 250);
  };

  const extend = () => {
    const total = (deadlineRef.current - startRef.current) / 1000;
    const next = Math.min(sessionCap, total + 60);
    deadlineRef.current = startRef.current + next * 1000;
    setRemaining(Math.round((deadlineRef.current - Date.now()) / 1000));
    force((n) => n + 1);
  };
  const canExtend = status === 'live' && (deadlineRef.current - startRef.current) / 1000 < sessionCap;

  const onRefFile = async (f: File | undefined) => {
    setRefErr(null);
    if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return setRefErr('PNG·JPEG·WEBP 이미지만 사용할 수 있습니다.');
    if (f.size > 10 * 1024 * 1024) return setRefErr('원본 이미지는 10MB 이하만 사용할 수 있습니다.');
    try {
      const r = await prepareReferenceImage(f, GENIE_MEDIA.maxReferenceImageBytesWebRtc);
      if (refImg) URL.revokeObjectURL(refImg.url);
      setRefImg({ data: r.data, mime_type: r.mime_type, bytes: r.bytes, url: URL.createObjectURL(f) });
    } catch (e) {
      setRefErr(e instanceof Error ? e.message : '이미지를 처리하지 못했습니다.');
    }
  };

  const start = async () => {
    if (ctx.mode === 'example' || !ctx.apiKey) return;
    if (!canRequest('genie')) {
      setError(friendly('QUOTA', 'SITE_LIMIT', '이 탭에서 정한 요청 한도에 도달했습니다.'));
      return;
    }
    const cost = estimateRealtimeCostUsd('genie', startSec);
    const ok = await confirm({
      action: `"${scenario.title}" 세계 생성·탐색 시작`,
      details: [
        `기본 ${startSec}초 후 자동 종료(60초씩 연장 가능, 공식 상한 ${OFFICIAL_MAX}초)`,
        '종료 버튼·시간 만료·페이지 이탈 시 complete() 신호로 과금을 멈춥니다.',
        '무료 티어가 없는 유료 기능입니다.',
      ],
      costText: cost != null ? `${startSec}초 약 ${formatUsd(cost)} (공식 단가 약 $0.10/초 기준)` : undefined,
    });
    if (!ok) return;
    setError(null);
    setNotice(null);
    setStatus('token');
    let tok;
    try {
      tok = await requestGenieToken(ctx.apiKey);
    } catch (e) {
      const fe = e instanceof ApiError ? e.friendlyError : friendly('NETWORK');
      if (fe.kind === 'BILLING') reportStatus('genie', 'BILLING_REQUIRED');
      if (fe.kind === 'PERMISSION') reportStatus('genie', 'PERMISSION_REQUIRED');
      setError(fe);
      setStatus('error');
      return;
    }
    addRequests('genie');
    setStatus('connecting');
    const handlers = {
      onFirstFrame: () => {
        setStatus('live');
        reportStatus('genie', 'AVAILABLE');
      },
      onError: (message: string, code?: string) => {
        const kind = /safety|block|prohibit/i.test(`${code} ${message}`) ? 'SAFETY' : 'WS_CLOSED';
        const m = sanitizeCloseReason(message);
        setError(friendly(kind, code ?? 'GENIE_STREAM', m ? `Google 메시지: "${m}"` : undefined));
      },
      onEnded: () => {
        stopTimer();
        sessionRef.current = null;
        setStatus((s) => (s === 'error' ? s : 'ended'));
      },
    };
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    let session = new GenieSession(handlers);
    /** SDK 오류에서 원인 한 줄(HTTP 상태·메시지)만 추려 화면에 보여 줌 — 토큰·키 모양 문자열은 지움 */
    const why = (e: unknown) => {
      const x = e as { httpStatus?: number; serverCode?: string; message?: string };
      const parts = [x?.httpStatus ? `HTTP ${x.httpStatus}` : '', x?.serverCode ?? '', sanitizeCloseReason(x?.message)].filter(Boolean);
      return parts.length ? `원인: ${parts.join(' · ')}` : undefined;
    };
    let firstWhy: string | undefined;
    try {
      await session.connect(tok.token, tok.interactionId, transportPref, video, canvas);
    } catch (e1) {
      firstWhy = why(e1);
      if (transportPref === 'webrtc') {
        // 공식 지원되는 두 번째 전송 방식으로 1회만 전환
        setNotice('WebRTC 연결에 실패해 WebSocket 방식으로 다시 연결했습니다(영상이 조금 덜 부드러울 수 있습니다).');
        session = new GenieSession(handlers);
        try {
          await session.connect(tok.token, tok.interactionId, 'websocket', video, canvas);
        } catch (e2) {
          setError(friendly('WS_CLOSED', 'GENIE_CONNECT', [firstWhy && `WebRTC ${firstWhy}`, why(e2) && `WebSocket ${why(e2)}`].filter(Boolean).join(' / ') || undefined));
          setStatus('error');
          return;
        }
      } else {
        setError(friendly('WS_CLOSED', 'GENIE_CONNECT', firstWhy));
        setStatus('error');
        return;
      }
    }
    sessionRef.current = session;
    setActiveTransport(session.transport);
    try {
      await session.setup(prompt.trim(), refImg ? { mime_type: refImg.mime_type, data: refImg.data } : undefined);
    } catch {
      setError(friendly('BAD_REQUEST', 'WORLD_SETUP'));
      await end('user');
      return;
    }
    setStatus((s) => (s === 'live' ? s : 'generating'));
    startTimer();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'KeyF' && !e.repeat && fullscreenSupported) {
      e.preventDefault();
      void toggleFullscreen();
      return;
    }
    const s = sessionRef.current;
    if (!s) return;
    const k = KEY_MAP[e.code];
    if (k) {
      e.preventDefault();
      if (!e.repeat) s.keyDown(k);
      return;
    }
    const act = scenario.actions.find((a) => a.key === e.code);
    if (act && !e.repeat) {
      e.preventDefault();
      if (!s.impulse(act.prompt)) setNotice('세계 변화는 약 3.5초에 한 번만 보낼 수 있습니다(공식 권장 간격).');
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const k = KEY_MAP[e.code];
    if (k) sessionRef.current?.keyUp(k);
  };

  const sendImpulse = () => {
    const t = impulseText.trim();
    if (!t || !sessionRef.current) return;
    if (sessionRef.current.impulse(t)) setImpulseText('');
    else setNotice('세계 변화는 약 3.5초에 한 번만 보낼 수 있습니다(공식 권장 간격).');
  };

  return (
    <div className="space-y-6">
      <Notice tone="warn" title="유료 전용 · 약 $0.10/초">
        Genie 4는 무료 티어가 없으며 공식 가격 기준 1초에 약 $0.10(1분 약 $6)이 청구됩니다. 서비스 지역(미국·서유럽·일본 등) 밖에서는 연결이 거부될 수 있습니다(이 사이트에서 지역 목록은 미확인).
      </Notice>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <section aria-labelledby={`${id}-sc`} className="space-y-4">
          <h2 id={`${id}-sc`} className="text-xl">
            1. 세계 고르기
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {GENIE_SCENARIOS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  disabled={busy}
                  aria-pressed={s.id === scenarioId}
                  onClick={() => {
                    setScenarioId(s.id);
                    setPrompt(s.prompt);
                  }}
                  className={`h-full w-full rounded-lg border p-3 text-left ${s.id === scenarioId ? 'border-genie-ink bg-genie-soft' : 'border-line bg-card hover:bg-bg'}`}
                >
                  <span className="block text-sm text-muted">{s.subject}</span>
                  <span className="block font-semibold">{s.title}</span>
                </button>
              </li>
            ))}
          </ul>
          <p>{scenario.koDescription}</p>
          <div>
            <label className="label" htmlFor={`${id}-prompt`}>
              <Term explain="AI에게 만들 세계를 설명하는 글입니다. 장소·시점·분위기·그림체를 구체적으로 적을수록 안정적입니다. 공식 예시처럼 영어로 적었으며 수정할 수 있습니다.">세계 설명(프롬프트)</Term>
            </label>
            <textarea id={`${id}-prompt`} className="input min-h-[120px] text-sm" value={prompt} maxLength={4000} disabled={busy} onChange={(e) => setPrompt(e.target.value)} />
            {warnings.map((w) => (
              <p key={w} className="mt-1 text-sm text-danger">
                {w}
              </p>
            ))}
          </div>
          <div>
            <p className="label">시작 장면 사진(선택, 16:9로 자동 자르기·48KB 이하 압축)</p>
            <div className="flex flex-wrap items-center gap-2">
              <label className={`btn-secondary cursor-pointer ${busy ? 'pointer-events-none opacity-50' : ''}`}>
                <ImagePlus aria-hidden className="h-4 w-4" /> 사진 고르기
                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={busy} onChange={(e) => void onRefFile(e.target.files?.[0])} />
              </label>
              {refImg && (
                <>
                  <img src={refImg.url} alt="선택한 시작 장면" className="h-12 w-auto rounded" />
                  <span className="text-sm text-muted">{(refImg.bytes / 1024).toFixed(0)}KB</span>
                  <button type="button" className="btn-ghost px-2" aria-label="사진 제거" disabled={busy} onClick={() => setRefImg(null)}>
                    <X aria-hidden className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
            {refErr && <p className="mt-1 text-sm text-danger">{refErr}</p>}
            <p className="mt-1 text-sm text-muted">학생 얼굴·실존 인물 사진은 사용하지 마세요.</p>
          </div>
          <fieldset className="flex flex-wrap gap-4" disabled={busy}>
            <legend className="label">연결 방식</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name={`${id}-tr`} className="h-5 w-5" checked={transportPref === 'webrtc'} onChange={() => setTransportPref('webrtc')} /> WebRTC(권장)
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name={`${id}-tr`} className="h-5 w-5" checked={transportPref === 'websocket'} onChange={() => setTransportPref('websocket')} /> WebSocket
            </label>
          </fieldset>
          <div className="card p-4">
            <h3 className="text-base">학생 관찰 질문</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {scenario.observe.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-gold-ink">{scenario.caution}</p>
          </div>
        </section>

        <section aria-labelledby={`${id}-play`} className="space-y-4">
          <h2 id={`${id}-play`} className="text-xl">
            2. 걸어 다니기
          </h2>
          {ctx.mode === 'example' ? (
            <div className="example-frame flex aspect-video flex-col items-center justify-center rounded-card p-6 text-center" data-testid="genie-placeholder">
              <p className="text-lg font-bold">예시 모드 — 실제 AI API 실행 결과가 아닙니다.</p>
              <p className="mt-2 max-w-md text-muted">
                Genie 4 영상은 유료 티어 API 키로 실제 연결했을 때만 볼 수 있습니다. 이 사이트는 다른 영상이나 가짜 화면으로 Genie를 흉내 내지 않습니다.
              </p>
              <p className="mt-3 text-sm text-muted">왼쪽에서 시나리오·프롬프트·관찰 질문을 미리 살펴보세요.</p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-3">
                {!busy && (
                  <button type="button" className="btn-primary" disabled={!prompt.trim()} onClick={() => void start()}>
                    <Play aria-hidden className="h-4 w-4" /> 세계 만들기 시작
                  </button>
                )}
                <p role="status" aria-live="polite" className="font-semibold">
                  {STATUS_TEXT[status]}
                </p>
                {(status === 'live' || status === 'generating') && (
                  <span className="chip border-line bg-bg font-mono">
                    남은 시간 {mmss(remaining)} · 예상 {formatUsd((estimateRealtimeCostUsd('genie', (Date.now() - startRef.current) / 1000) ?? 0))} 사용 <SiteCalcLabel />
                  </span>
                )}
                {busy && status !== 'ending' && (
                  <div className="ml-auto flex gap-2">
                    <button type="button" className="btn-secondary" disabled={!canExtend} onClick={extend}>
                      <Plus aria-hidden className="h-4 w-4" /> 60초 연장
                    </button>
                    <button type="button" className="btn-danger" onClick={() => void end('user')}>
                      <Square aria-hidden className="h-4 w-4" /> 세션 종료
                    </button>
                  </div>
                )}
              </div>
              {error && <ErrorNotice error={error} />}
              {notice && <Notice tone="info">{notice}</Notice>}
              <div
                ref={stageRef}
                tabIndex={0}
                role="application"
                aria-label="Genie 세계 화면. 클릭하거나 포커스한 뒤 W A S D로 이동, 방향키로 시선, E와 Q로 세계 변화, F로 전체 화면"
                onKeyDown={onKeyDown}
                onKeyUp={onKeyUp}
                onFocus={() => setFocused(true)}
                onBlur={() => {
                  setFocused(false);
                  sessionRef.current?.releaseAll();
                }}
                className={`relative overflow-hidden bg-ink outline-none ${isFullscreen ? 'h-screen w-screen' : `aspect-video rounded-card ${focused ? 'ring-4 ring-genie' : ''}`}`}
                data-testid="genie-stage"
              >
                <video ref={videoRef} autoPlay playsInline className={`h-full w-full object-contain ${activeTransport === 'webrtc' ? '' : 'hidden'}`} />
                <canvas ref={canvasRef} width={GENIE_MEDIA.width} height={GENIE_MEDIA.height} className={`h-full w-full object-contain ${activeTransport === 'websocket' ? '' : 'hidden'}`} />
                {status !== 'live' && (
                  <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-white/80">
                    {status === 'generating' ? '첫 장면을 그리는 중입니다… (5~9초)' : status === 'idle' ? '시작을 누르면 이곳에 AI가 만든 세계가 나타납니다.' : STATUS_TEXT[status]}
                  </div>
                )}
                {fullscreenSupported && (
                  <div className="absolute right-3 top-3 flex items-center gap-2">
                    {isFullscreen && (status === 'live' || status === 'generating') && (
                      <span className="rounded-lg bg-ink/70 px-3 py-1.5 font-mono text-sm text-white">남은 시간 {mmss(remaining)}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => void toggleFullscreen()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ink/70 px-3 py-1.5 text-sm font-semibold text-white hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                      aria-label={isFullscreen ? '전체 화면 끝내기 (F 또는 Esc)' : '전체 화면으로 보기 (F)'}
                    >
                      {isFullscreen ? <Minimize2 aria-hidden className="h-4 w-4" /> : <Maximize2 aria-hidden className="h-4 w-4" />}
                      {isFullscreen ? '작게 보기' : '전체 화면'}
                    </button>
                  </div>
                )}
                {isFullscreen && status === 'live' && (
                  <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-lg bg-ink/70 px-3 py-1 text-sm text-white">
                    W A S D 이동 · 방향키 시선 · Esc로 나가기
                  </div>
                )}
                {status === 'live' && !focused && <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-ink/70 px-3 py-1 text-sm text-white">화면을 클릭하면 키보드로 움직일 수 있어요</div>}
              </div>
              {status === 'live' && (
                <div className="grid gap-4 md:grid-cols-[auto_1fr]">
                  <div className="card p-3" aria-label="터치 이동 버튼">
                    <p className="mb-2 text-sm text-muted">터치 이동(누르고 있기)</p>
                    <div className="flex gap-4">
                      <div className="grid grid-cols-3 gap-1">
                        <span />
                        <PadButton k="key_w" label="앞으로(W)" icon="W" session={sessionRef.current} />
                        <span />
                        <PadButton k="key_a" label="왼쪽으로(A)" icon="A" session={sessionRef.current} />
                        <PadButton k="key_s" label="뒤로(S)" icon="S" session={sessionRef.current} />
                        <PadButton k="key_d" label="오른쪽으로(D)" icon="D" session={sessionRef.current} />
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <span />
                        <PadButton k="arrow_up" label="위 보기" icon={<ArrowUp aria-hidden className="h-5 w-5" />} session={sessionRef.current} />
                        <span />
                        <PadButton k="arrow_left" label="왼쪽 보기" icon={<ArrowLeft aria-hidden className="h-5 w-5" />} session={sessionRef.current} />
                        <PadButton k="arrow_down" label="아래 보기" icon={<ArrowDown aria-hidden className="h-5 w-5" />} session={sessionRef.current} />
                        <PadButton k="arrow_right" label="오른쪽 보기" icon={<ArrowRight aria-hidden className="h-5 w-5" />} session={sessionRef.current} />
                      </div>
                    </div>
                  </div>
                  <div className="card space-y-3 p-3">
                    <p className="text-sm text-muted">세계 변화(1.5초 동안 반복 전송, 이후 2초 대기)</p>
                    <div className="flex flex-wrap gap-2">
                      {scenario.actions.map((a) => (
                        <button key={a.key} type="button" className="btn-secondary" onClick={() => !sessionRef.current?.impulse(a.prompt) && setNotice('세계 변화는 약 3.5초에 한 번만 보낼 수 있습니다.')}>
                          <Sparkles aria-hidden className="h-4 w-4" /> {a.label} ({a.key.replace('Key', '')})
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <label htmlFor={`${id}-imp`} className="sr-only">
                        세계 변화 직접 입력(영어 권장)
                      </label>
                      <input id={`${id}-imp`} className="input flex-1" maxLength={300} value={impulseText} onChange={(e) => setImpulseText(e.target.value)} placeholder="예: Snow starts falling gently" />
                      <button type="button" className="btn-secondary" onClick={sendImpulse} disabled={!impulseText.trim()}>
                        보내기
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <p className="text-sm text-muted">
            화면 해상도 1280×720 · 초당 24장 · 세션 최대 {OFFICIAL_MAX}초(45~90초가 가장 안정적). 오래 뒤돌아보면 장면이 바뀔 수 있습니다. 생성 영상의 SynthID 워터마크 여부는 미확인입니다.
          </p>
        </section>
      </div>
      {dialog}
    </div>
  );
}

export default function GenieLabPage() {
  return <LabShell lab="genie">{(ctx) => <GenieLab key={ctx.mode} ctx={ctx} />}</LabShell>;
}
