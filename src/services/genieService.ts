/**
 * Genie 4 브라우저 세션 (Interactions API, @google/genai SDK)
 * 출처: https://aistudio.google.com/docs/genie (2026-12-05 확인)
 * - 서버(/api/token)가 인터랙션을 만들고 세션 전용 토큰을 발급 → 브라우저가 토큰으로 직접 연결
 * - WebRTC(권장) 실패 시 WebSocket으로 한 번만 전환(교수님에게 표시)
 * - 🔴 종료는 항상 complete() (detach()는 과금이 멈추지 않음)
 * - 🔴 SDK 자동 재시도 끔. 다른 API로 대체하거나 가짜 영상을 만들지 않음
 */
import { API_VERSION } from '../config/models';
import { GENIE_MEDIA } from '../config/audio';
import { base64ToBytes } from '../utils/pcm';

export type GenieTransport = 'webrtc' | 'websocket';
export type GenieKey = 'key_w' | 'key_a' | 'key_s' | 'key_d' | 'arrow_up' | 'arrow_down' | 'arrow_left' | 'arrow_right';

/** 공식 기본 학습 입력만 매핑 (key_e·space는 내장 동작 없음) */
export const KEY_MAP: Record<string, GenieKey> = {
  KeyW: 'key_w',
  KeyA: 'key_a',
  KeyS: 'key_s',
  KeyD: 'key_d',
  ArrowUp: 'arrow_up',
  ArrowDown: 'arrow_down',
  ArrowLeft: 'arrow_left',
  ArrowRight: 'arrow_right',
};

export interface GenieHandlers {
  onFirstFrame?: () => void;
  onError?: (message: string, code?: string) => void;
  onEnded?: (kind: 'completed' | 'cancelled' | 'closed') => void;
}

interface Connection {
  send(input: string | Record<string, unknown>): Promise<void>;
  receive(): AsyncGenerator<Record<string, unknown>>;
  complete(): Promise<void>;
  cancel(): Promise<void>;
  detach(): void;
  transport?: { setVideoElement(el: HTMLVideoElement | null): void };
}

/** WebSocket 전송 시 JPEG 프레임·48kHz 스테레오 PCM 렌더러 (공식 디코딩 예시 기반) */
class WsMediaRenderer {
  private audioCtx: AudioContext | null = null;
  private nextPlay = 0;
  private seq = 0;
  private latest = 0;
  private ctx2d: CanvasRenderingContext2D | null;
  constructor(
    private canvas: HTMLCanvasElement,
    private onFirst: () => void,
  ) {
    this.ctx2d = canvas.getContext('2d');
  }
  video(b64: string) {
    const s = ++this.seq;
    void createImageBitmap(new Blob([base64ToBytes(b64) as BlobPart], { type: 'image/jpeg' }))
      .then((bmp) => {
        if (s > this.latest) {
          if (this.latest === 0) this.onFirst();
          this.latest = s;
          this.ctx2d?.drawImage(bmp, 0, 0, this.canvas.width, this.canvas.height);
        }
        bmp.close();
      })
      .catch(() => undefined);
  }
  audio(b64: string) {
    if (!this.audioCtx) this.audioCtx = new AudioContext({ sampleRate: GENIE_MEDIA.audioSampleRate });
    const bytes = base64ToBytes(b64);
    const n = Math.floor(bytes.byteLength / 4);
    if (!n) return;
    const view = new DataView(bytes.buffer, bytes.byteOffset, n * 4);
    const buf = this.audioCtx.createBuffer(2, n, GENIE_MEDIA.audioSampleRate);
    const l = buf.getChannelData(0);
    const r = buf.getChannelData(1);
    for (let i = 0; i < n; i++) {
      l[i] = view.getInt16(i * 4, true) / 32768;
      r[i] = view.getInt16(i * 4 + 2, true) / 32768;
    }
    const src = this.audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(this.audioCtx.destination);
    const at = Math.max(this.audioCtx.currentTime + 0.04, this.nextPlay);
    src.start(at);
    this.nextPlay = at + buf.duration;
  }
  close() {
    void this.audioCtx?.close().catch(() => undefined);
    this.audioCtx = null;
  }
}

export class GenieSession {
  private conn: Connection | null = null;
  private renderer: WsMediaRenderer | null = null;
  private held = new Set<GenieKey>();
  private lastImpulse = 0;
  private impulseTimer: number | null = null;
  private ended = false;
  private firstFrame = false;
  transport: GenieTransport = 'webrtc';

  constructor(private handlers: GenieHandlers) {}

  private markFirst = () => {
    if (!this.firstFrame) {
      this.firstFrame = true;
      this.handlers.onFirstFrame?.();
    }
  };

  /** 토큰으로 연결 (SDK는 필요할 때만 불러옴) */
  async connect(token: string, interactionId: string, transport: GenieTransport, video: HTMLVideoElement, canvas: HTMLCanvasElement): Promise<void> {
    const { GoogleGenAI } = await import('@google/genai');
    // 공식: 세션 토큰을 apiKey 자리에 넣어 브라우저 클라이언트를 만든다. 자동 재시도 끔
    const ai = new GoogleGenAI({ apiKey: token, apiVersion: API_VERSION, httpOptions: { retryOptions: { attempts: 1 } } });
    this.transport = transport;
    const conn = (await ai.interactions.connect(interactionId, { transport, api_version: API_VERSION }, { timeout_ms: 30_000, retries: { strategy: 'none' } })) as unknown as Connection;
    this.conn = conn;
    if (transport === 'webrtc') {
      conn.transport?.setVideoElement(video);
      const onPlay = () => this.markFirst();
      video.addEventListener('playing', onPlay, { once: true });
    } else {
      this.renderer = new WsMediaRenderer(canvas, this.markFirst);
    }
    void this.receiveLoop();
  }

  private async receiveLoop() {
    const conn = this.conn;
    if (!conn) return;
    try {
      for await (const ev of conn.receive()) {
        const type = ev.event_type as string | undefined;
        if (type === 'step.delta') {
          const d = ev.delta as { type?: string; data?: string } | undefined;
          if (d?.data && this.renderer) {
            if (d.type === 'video') this.renderer.video(d.data);
            else if (d.type === 'audio') this.renderer.audio(d.data);
          }
        } else if (type === 'error') {
          const e = ev.error as { message?: string; code?: string } | undefined;
          this.handlers.onError?.(e?.message ?? 'Genie 스트림 오류', e?.code);
        } else if (type === 'interaction.completed') {
          this.finish('completed');
          return;
        } else if (type === 'interaction.cancelled' || type === 'interaction.canceled') {
          this.finish('cancelled');
          return;
        }
      }
      this.finish('closed');
    } catch (e) {
      if (!this.ended) this.handlers.onError?.(e instanceof Error ? e.message : '연결 오류');
      this.finish('closed');
    }
  }

  private finish(kind: 'completed' | 'cancelled' | 'closed') {
    if (this.ended) return;
    this.ended = true;
    this.cleanupLocal();
    this.handlers.onEnded?.(kind);
  }

  private cleanupLocal() {
    if (this.impulseTimer != null) window.clearInterval(this.impulseTimer);
    this.impulseTimer = null;
    this.renderer?.close();
    this.renderer = null;
    this.held.clear();
  }

  /** 세계 설정 — 세션당 정확히 1회 */
  async setup(prompt: string, referenceImage?: { mime_type: string; data: string }) {
    await this.conn?.send({ event_type: 'world_setup', world_prompt: { text: prompt }, ...(referenceImage ? { reference_image: referenceImage } : {}) });
  }

  keyDown(k: GenieKey) {
    if (!this.conn || this.ended || this.held.has(k)) return;
    this.held.add(k);
    void this.conn.send({ event_type: 'user_action', action: 'key_down', input: k }).catch(() => undefined);
  }

  keyUp(k: GenieKey) {
    if (!this.conn || this.ended || !this.held.has(k)) return;
    this.held.delete(k);
    void this.conn.send({ event_type: 'user_action', action: 'key_up', input: k }).catch(() => undefined);
  }

  releaseAll() {
    for (const k of [...this.held]) this.keyUp(k);
  }

  /** 세계 변화 지시 — 공식 권장: 150ms 간격 10회 반복, 2초 쿨다운. 쿨다운 중이면 false */
  impulse(text: string): boolean {
    const now = Date.now();
    if (!this.conn || this.ended || now - this.lastImpulse < GENIE_MEDIA.textCooldownMs + GENIE_MEDIA.textImpulseRepeats * GENIE_MEDIA.textImpulseIntervalMs) return false;
    this.lastImpulse = now;
    let sent = 0;
    const conn = this.conn;
    this.impulseTimer = window.setInterval(() => {
      void conn.send(text).catch(() => undefined);
      if (++sent >= GENIE_MEDIA.textImpulseRepeats && this.impulseTimer != null) {
        window.clearInterval(this.impulseTimer);
        this.impulseTimer = null;
      }
    }, GENIE_MEDIA.textImpulseIntervalMs);
    return true;
  }

  /** 종료 — complete()로 서버 생성·과금 중단. 실패하면 cancel() */
  async end(): Promise<void> {
    const conn = this.conn;
    if (!conn || this.ended) return;
    this.releaseAll();
    try {
      await conn.complete();
    } catch {
      try {
        await conn.cancel();
      } catch {
        /* 무시 */
      }
    }
    // 완료 이벤트가 오지 않아도 로컬 정리는 진행
    window.setTimeout(() => this.finish('completed'), 3000);
  }

  get active(): boolean {
    return !!this.conn && !this.ended;
  }
}

/** 참조 이미지: 16:9 가운데 자르기 → JPEG, 최대 바이트 이하로 품질·크기 조정 */
export async function prepareReferenceImage(file: Blob, maxBytes: number): Promise<{ data: string; mime_type: 'image/jpeg'; bytes: number; width: number; height: number }> {
  const bmp = await createImageBitmap(file);
  const targetRatio = 16 / 9;
  let sw = bmp.width;
  let sh = Math.round(sw / targetRatio);
  if (sh > bmp.height) {
    sh = bmp.height;
    sw = Math.round(sh * targetRatio);
  }
  const sx = Math.round((bmp.width - sw) / 2);
  const sy = Math.round((bmp.height - sh) / 2);
  const canvas = document.createElement('canvas');
  const widths = [1280, 960, 768, 640, 512, 384];
  for (const w of widths) {
    canvas.width = Math.min(w, sw);
    canvas.height = Math.round(canvas.width / targetRatio);
    canvas.getContext('2d')?.drawImage(bmp, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    for (const q of [0.85, 0.7, 0.55, 0.4]) {
      const url = canvas.toDataURL('image/jpeg', q);
      const data = url.slice(url.indexOf(',') + 1);
      const bytes = Math.floor((data.length * 3) / 4);
      if (bytes <= maxBytes) {
        bmp.close();
        return { data, mime_type: 'image/jpeg', bytes, width: canvas.width, height: canvas.height };
      }
    }
  }
  bmp.close();
  throw new Error('이미지를 충분히 작게 줄이지 못했습니다. 더 단순한 이미지를 사용해 주세요.');
}
