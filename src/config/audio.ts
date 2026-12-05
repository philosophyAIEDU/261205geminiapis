/**
 * 오디오·영상 규격 (공식 문서 값, 2026-12-05 확인)
 * - Live API 기술 사양: https://aistudio.google.com/docs/live-api#technical-specifications
 * - Live Translate: https://aistudio.google.com/docs/live-api/live-translate#sending-audio
 * - Genie 4: https://aistudio.google.com/docs/genie#decoding-stream
 */
export const LIVE_AUDIO = {
  /** 입력: raw 16-bit PCM, 16kHz, little-endian, mono */
  inputSampleRate: 16_000,
  inputMimeType: 'audio/pcm;rate=16000',
  /** 출력: raw 16-bit PCM, 24kHz, little-endian, mono */
  outputSampleRate: 24_000,
  channels: 1,
  /** Translate 문서: "Send audio in chunks of 100ms" → 1,600 샘플 */
  chunkMs: 100,
} as const;

export const LIVE_VIDEO = {
  /** 공식: 이미지(JPEG) 최대 초당 1장 */
  maxFps: 1,
  mimeType: 'image/jpeg',
  camera: { width: 640, height: 480, quality: 0.8 },
  screen: { width: 1280, height: 720, quality: 0.7 },
} as const;

export const GENIE_MEDIA = {
  /** WebSocket 전송 시 오디오: audio/l16, 48kHz, 2채널 인터리브, 16-bit LE */
  audioSampleRate: 48_000,
  audioChannels: 2,
  /** 영상: 1280x720, 16:9, 24fps, 프레임마다 base64 JPEG (WebSocket) */
  width: 1280,
  height: 720,
  fps: 24,
  /** WebRTC 데이터 채널 64KB 한도 → 참조 이미지 JPEG 48KB 이하 권장 */
  maxReferenceImageBytesWebRtc: 48 * 1024,
  /** 세션 중 텍스트 지시: 150ms 간격 10회 반복 권장, 2초 쿨다운 */
  textImpulseRepeats: 10,
  textImpulseIntervalMs: 150,
  textCooldownMs: 2_000,
} as const;

export const samplesPerChunk = (sampleRate: number, ms: number): number =>
  Math.round((sampleRate * ms) / 1000);
