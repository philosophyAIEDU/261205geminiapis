/**
 * 브라우저 오디오 입출력 — 마이크 캡처(16kHz PCM16 100ms 청크) / AI 음성 재생(24kHz)
 * 🔴 녹음 파일을 만들거나 저장하지 않습니다. stop()/close()는 모든 트랙·컨텍스트를 해제합니다.
 */
import { LIVE_AUDIO } from '../config/audio';
import { PcmChunker, base64ToBytes, bytesToBase64, int16ToFloat32, int16ToLeBytes, leBytesToInt16, rms } from '../utils/pcm';

export class MicCapture {
  private stream: MediaStream | null = null;
  private ctx: AudioContext | null = null;
  private node: AudioWorkletNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  muted = false;

  /** onChunk: base64 PCM16 LE 16kHz 100ms, onLevel: 0~1 */
  async start(onChunk: (b64: string) => void, onLevel?: (v: number) => void): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioWorkletNode === 'undefined') {
      throw new DOMException('AudioWorklet 미지원', 'TypeError');
    }
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    this.ctx = new AudioContext();
    await this.ctx.audioWorklet.addModule('/worklets/capture-processor.js');
    this.source = this.ctx.createMediaStreamSource(this.stream);
    this.node = new AudioWorkletNode(this.ctx, 'capture-processor');
    const chunker = new PcmChunker(this.ctx.sampleRate, LIVE_AUDIO.inputSampleRate, LIVE_AUDIO.chunkMs);
    this.node.port.onmessage = (e: MessageEvent<Float32Array>) => {
      onLevel?.(this.muted ? 0 : Math.min(1, rms(e.data) * 4));
      const frame = this.muted ? new Float32Array(e.data.length) : e.data;
      for (const c of chunker.push(frame)) onChunk(bytesToBase64(int16ToLeBytes(c)));
    };
    this.source.connect(this.node);
    // 출력은 연결하지 않아 내 목소리가 스피커로 다시 나오지 않음
  }

  stop(): void {
    try {
      if (this.node) this.node.port.onmessage = null;
      this.source?.disconnect();
      this.node?.disconnect();
    } catch {
      /* 이미 해제됨 */
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.ctx?.close().catch(() => undefined);
    this.stream = null;
    this.ctx = null;
    this.node = null;
    this.source = null;
  }
}

export class PcmPlayer {
  private ctx: AudioContext | null = null;
  private node: AudioWorkletNode | null = null;
  private gain: GainNode | null = null;

  async init(): Promise<void> {
    this.ctx = new AudioContext({ sampleRate: LIVE_AUDIO.outputSampleRate });
    await this.ctx.audioWorklet.addModule('/worklets/playback-processor.js');
    this.node = new AudioWorkletNode(this.ctx, 'playback-processor');
    this.gain = this.ctx.createGain();
    this.node.connect(this.gain).connect(this.ctx.destination);
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }

  /** base64 PCM16 LE 24kHz */
  enqueue(b64: string): void {
    if (!this.node) return;
    this.node.port.postMessage(int16ToFloat32(leBytesToInt16(base64ToBytes(b64))));
  }

  /** 끼어들기: 남은 재생 큐 즉시 비우기 */
  interrupt(): void {
    this.node?.port.postMessage('interrupt');
  }

  setVolume(v: number): void {
    if (this.gain) this.gain.gain.value = Math.max(0, Math.min(1, v));
  }

  close(): void {
    this.interrupt();
    try {
      this.node?.disconnect();
      this.gain?.disconnect();
    } catch {
      /* 이미 해제됨 */
    }
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.node = null;
    this.gain = null;
  }
}

/** 카메라·화면 → JPEG base64, 초당 최대 1장 */
export class FrameSender {
  private stream: MediaStream | null = null;
  private timer: number | null = null;
  private video: HTMLVideoElement | null = null;
  private canvas = document.createElement('canvas');

  get mediaStream(): MediaStream | null {
    return this.stream;
  }

  async start(
    kind: 'camera' | 'screen',
    spec: { width: number; height: number; quality: number },
    fps: number,
    onFrame: (b64: string) => void,
    onEnded: () => void,
  ): Promise<MediaStream> {
    this.stream =
      kind === 'camera'
        ? await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: spec.width }, height: { ideal: spec.height } }, audio: false })
        : await navigator.mediaDevices.getDisplayMedia({ video: { width: { ideal: spec.width }, height: { ideal: spec.height } }, audio: false });
    this.stream.getVideoTracks()[0]?.addEventListener('ended', onEnded);
    this.video = document.createElement('video');
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.srcObject = this.stream;
    await this.video.play().catch(() => undefined);
    const interval = Math.max(1000, Math.round(1000 / Math.min(fps, 1)));
    this.timer = window.setInterval(() => {
      const v = this.video;
      if (!v || !v.videoWidth) return;
      const scale = Math.min(1, spec.width / v.videoWidth, spec.height / v.videoHeight);
      this.canvas.width = Math.round(v.videoWidth * scale);
      this.canvas.height = Math.round(v.videoHeight * scale);
      this.canvas.getContext('2d')?.drawImage(v, 0, 0, this.canvas.width, this.canvas.height);
      const url = this.canvas.toDataURL('image/jpeg', spec.quality);
      onFrame(url.slice(url.indexOf(',') + 1));
    }, interval);
    return this.stream;
  }

  stop(): void {
    if (this.timer != null) window.clearInterval(this.timer);
    this.timer = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    if (this.video) this.video.srcObject = null;
    this.stream = null;
    this.video = null;
  }
}
