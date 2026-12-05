/**
 * 마이크 캡처 AudioWorklet — 원본 샘플레이트의 Float32 프레임(약 32ms)을 메인 스레드로 보냅니다.
 * 리샘플(→16kHz)·청크(100ms)·PCM16 변환은 메인 스레드의 src/utils/pcm.ts(PcmChunker)가 합니다.
 * 참고: google-gemini/gemini-live-api-examples capture.worklet.js
 */
class CaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.size = 1536;
    this.buf = new Float32Array(this.size);
    this.i = 0;
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch) {
      for (let k = 0; k < ch.length; k++) {
        this.buf[this.i++] = ch[k];
        if (this.i >= this.size) {
          this.port.postMessage(this.buf.slice());
          this.i = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor('capture-processor', CaptureProcessor);
