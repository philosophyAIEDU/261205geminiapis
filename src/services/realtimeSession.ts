/**
 * Live API WebSocket 세션 (Gemini 4 Live / Live Translate 공통)
 * - 접속: wss://…BidiGenerateContentConstrained?access_token=<임시 토큰>
 *   (공식: 임시 토큰은 access_token 쿼리로 전달. 진짜 API 키는 절대 URL에 넣지 않음)
 * - 첫 메시지: { setup } — 서버가 만든 setup (Translate 는 토큰에 고정된 값과 같음)
 * - 메시지 형식 출처: 공식 예제 geminilive.js, Live API reference (2026-12-05 확인)
 * 🔴 자동 재연결하지 않습니다. 콘솔에 내용을 기록하지 않습니다.
 */
import { LIVE_CONSTRAINED_WS_URL } from '../config/models';
import { LIVE_AUDIO, LIVE_VIDEO } from '../config/audio';
import type { LiveSetup } from './liveSetup';

export interface Transcript {
  text: string;
  finished: boolean;
  languageCode?: string;
}

export interface RealtimeHandlers {
  onSetupComplete?: () => void;
  onAudio?: (b64: string) => void;
  onText?: (text: string) => void;
  onInputTranscript?: (t: Transcript) => void;
  onOutputTranscript?: (t: Transcript) => void;
  onInterrupted?: () => void;
  onTurnComplete?: () => void;
  onGoAway?: (timeLeft?: string) => void;
  onClose?: (code: number, reason: string) => void;
  onError?: () => void;
}

type ServerMessage = {
  setupComplete?: unknown;
  goAway?: { timeLeft?: string };
  serverContent?: {
    modelTurn?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string }; text?: string }> };
    inputTranscription?: Transcript;
    outputTranscription?: Transcript;
    interrupted?: boolean;
    turnComplete?: boolean;
  };
};

/** 서버 메시지 1개 → 핸들러 호출 (순수 함수에 가깝게 분리해 테스트) */
export function dispatchServerMessage(msg: ServerMessage, h: RealtimeHandlers): void {
  if (msg.setupComplete) {
    h.onSetupComplete?.();
    return;
  }
  if (msg.goAway) h.onGoAway?.(msg.goAway.timeLeft);
  const sc = msg.serverContent;
  if (!sc) return;
  for (const p of sc.modelTurn?.parts ?? []) {
    if (p.inlineData?.data) h.onAudio?.(p.inlineData.data);
    else if (p.text) h.onText?.(p.text);
  }
  if (sc.inputTranscription) h.onInputTranscript?.({ text: sc.inputTranscription.text ?? '', finished: !!sc.inputTranscription.finished, languageCode: sc.inputTranscription.languageCode });
  if (sc.outputTranscription) h.onOutputTranscript?.({ text: sc.outputTranscription.text ?? '', finished: !!sc.outputTranscription.finished, languageCode: sc.outputTranscription.languageCode });
  if (sc.interrupted) h.onInterrupted?.();
  if (sc.turnComplete) h.onTurnComplete?.();
}

export class RealtimeSession {
  private ws: WebSocket | null = null;
  private closedByUser = false;

  constructor(private handlers: RealtimeHandlers) {}

  connect(token: string, setup: LiveSetup): void {
    const url = `${LIVE_CONSTRAINED_WS_URL}?access_token=${encodeURIComponent(token)}`;
    const ws = new WebSocket(url);
    this.ws = ws;
    ws.onopen = () => ws.send(JSON.stringify({ setup }));
    ws.onmessage = async (ev: MessageEvent) => {
      let text: string;
      if (typeof ev.data === 'string') text = ev.data;
      else if (ev.data instanceof Blob) text = await ev.data.text();
      else text = new TextDecoder().decode(ev.data as ArrayBuffer);
      try {
        dispatchServerMessage(JSON.parse(text) as ServerMessage, this.handlers);
      } catch {
        /* 해석할 수 없는 메시지는 무시 */
      }
    };
    ws.onerror = () => {
      if (!this.closedByUser) this.handlers.onError?.();
    };
    ws.onclose = (ev) => {
      this.ws = null;
      this.handlers.onClose?.(ev.code, this.closedByUser ? 'user' : ev.reason);
    };
  }

  get open(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  private send(msg: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg));
  }

  sendAudio(b64: string): void {
    this.send({ realtimeInput: { audio: { mimeType: LIVE_AUDIO.inputMimeType, data: b64 } } });
  }

  /** 오디오 스트림 일시 정지 알림(마이크 끔) */
  sendAudioStreamEnd(): void {
    this.send({ realtimeInput: { audioStreamEnd: true } });
  }

  sendVideoFrame(b64Jpeg: string): void {
    this.send({ realtimeInput: { video: { mimeType: LIVE_VIDEO.mimeType, data: b64Jpeg } } });
  }

  sendText(text: string): void {
    this.send({ realtimeInput: { text } });
  }

  close(): void {
    this.closedByUser = true;
    try {
      this.ws?.close(1000, 'user');
    } catch {
      /* 무시 */
    }
    this.ws = null;
  }
}
