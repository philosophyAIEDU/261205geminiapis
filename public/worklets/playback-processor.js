/**
 * 재생 AudioWorklet — Float32 PCM 큐를 순서대로 재생. "interrupt" 메시지면 큐를 즉시 비웁니다(끼어들기).
 * 참고: google-gemini/gemini-live-api-examples playback.worklet.js
 */
class PlaybackProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.q = [];
    this.off = 0;
    this.port.onmessage = (e) => {
      if (e.data === 'interrupt') {
        this.q = [];
        this.off = 0;
      } else if (e.data instanceof Float32Array) {
        this.q.push(e.data);
      }
    };
  }
  process(_inputs, outputs) {
    const out = outputs[0] && outputs[0][0];
    if (!out) return true;
    let o = 0;
    while (o < out.length && this.q.length) {
      const cur = this.q[0];
      const n = Math.min(out.length - o, cur.length - this.off);
      for (let k = 0; k < n; k++) out[o++] = cur[this.off++];
      if (this.off >= cur.length) {
        this.q.shift();
        this.off = 0;
      }
    }
    while (o < out.length) out[o++] = 0;
    return true;
  }
}
registerProcessor('playback-processor', PlaybackProcessor);
