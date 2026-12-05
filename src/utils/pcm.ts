/**
 * PCM 변환 순수 함수 (단위 테스트 대상)
 * - 입력: Float32(-1~1) → 16-bit little-endian PCM
 * - 출력: base64 PCM16 → Float32
 * 공식 규격: 입력 16kHz mono PCM16 LE, 출력 24kHz mono PCM16 LE (Live API 기술 사양)
 */

export function float32ToInt16(f: Float32Array): Int16Array {
  const out = new Int16Array(f.length);
  for (let i = 0; i < f.length; i++) {
    const s = Math.max(-1, Math.min(1, f[i]));
    out[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
  }
  return out;
}

export function int16ToFloat32(i16: Int16Array): Float32Array {
  const out = new Float32Array(i16.length);
  for (let i = 0; i < i16.length; i++) out[i] = i16[i] / (i16[i] < 0 ? 0x8000 : 0x7fff);
  return out;
}

/** Int16Array → little-endian 바이트 (플랫폼 엔디언과 무관) */
export function int16ToLeBytes(i16: Int16Array): Uint8Array {
  const buf = new ArrayBuffer(i16.length * 2);
  const view = new DataView(buf);
  for (let i = 0; i < i16.length; i++) view.setInt16(i * 2, i16[i], true);
  return new Uint8Array(buf);
}

export function leBytesToInt16(bytes: Uint8Array): Int16Array {
  const n = Math.floor(bytes.length / 2);
  const out = new Int16Array(n);
  const view = new DataView(bytes.buffer, bytes.byteOffset, n * 2);
  for (let i = 0; i < n; i++) out[i] = view.getInt16(i * 2, true);
  return out;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let s = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) s += String.fromCharCode(...bytes.subarray(i, i + CH));
  return btoa(s);
}

export function base64ToBytes(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

/** 선형 보간 리샘플링 (브라우저 마이크 48kHz 등 → 16kHz) */
export function resampleLinear(input: Float32Array, fromRate: number, toRate: number): Float32Array {
  if (fromRate === toRate) return input.slice();
  const ratio = fromRate / toRate;
  const len = Math.floor(input.length / ratio);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const i1 = Math.min(i0 + 1, input.length - 1);
    const t = pos - i0;
    out[i] = input[i0] * (1 - t) + input[i1] * t;
  }
  return out;
}

/**
 * 연속 입력을 고정 길이 청크로 자르는 버퍼 (예: 16kHz × 100ms = 1,600 샘플)
 * 리샘플 경계 오차를 줄이기 위해 원본 비율로 누적한 뒤 청크 단위로 리샘플합니다.
 */
export class PcmChunker {
  private buf: Float32Array;
  private len = 0;
  private readonly inChunk: number;

  constructor(
    private readonly fromRate: number,
    private readonly toRate: number,
    private readonly chunkMs: number,
  ) {
    this.inChunk = Math.round((fromRate * chunkMs) / 1000);
    this.buf = new Float32Array(this.inChunk * 4);
  }

  /** 새 프레임을 넣고, 완성된 청크(목표 샘플레이트 Int16)를 반환 */
  push(frame: Float32Array): Int16Array[] {
    if (this.len + frame.length > this.buf.length) {
      const nb = new Float32Array(Math.max(this.buf.length * 2, this.len + frame.length));
      nb.set(this.buf.subarray(0, this.len));
      this.buf = nb;
    }
    this.buf.set(frame, this.len);
    this.len += frame.length;
    const out: Int16Array[] = [];
    while (this.len >= this.inChunk) {
      const chunk = this.buf.subarray(0, this.inChunk);
      out.push(float32ToInt16(resampleLinear(chunk, this.fromRate, this.toRate)));
      this.buf.copyWithin(0, this.inChunk, this.len);
      this.len -= this.inChunk;
    }
    return out;
  }

  get expectedOutSamples(): number {
    return Math.round((this.toRate * this.chunkMs) / 1000);
  }
}

/** RMS 음량(0~1) — 마이크 레벨 표시용 */
export function rms(f: Float32Array): number {
  if (!f.length) return 0;
  let s = 0;
  for (let i = 0; i < f.length; i++) s += f[i] * f[i];
  return Math.sqrt(s / f.length);
}
