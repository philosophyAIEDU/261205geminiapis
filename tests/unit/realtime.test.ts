import { describe, expect, it, vi } from 'vitest';
import { PcmChunker, base64ToBytes, bytesToBase64, float32ToInt16, int16ToFloat32, int16ToLeBytes, leBytesToInt16, resampleLinear, rms } from '../../src/utils/pcm';
import { appendTranscript, closeAll, type TranscriptEntry } from '../../src/hooks/useRealtimeSession';
import { dispatchServerMessage } from '../../src/services/realtimeSession';
import { TUTOR_PRESETS, buildSystemInstruction, defaultSettings } from '../../src/data/tutorPresets';
import { buildLiveSetup, LiveOptionsSchema, TranslateOptionsSchema } from '../../src/services/liveSetup';

describe('PCM', () => {
  it('Float32 ↔ Int16 범위·클리핑', () => {
    const i = float32ToInt16(new Float32Array([0, 1, -1, 2, -2, 0.5]));
    expect(Array.from(i)).toEqual([0, 32767, -32768, 32767, -32768, 16384]);
    const f = int16ToFloat32(i);
    expect(f[1]).toBeCloseTo(1);
    expect(f[2]).toBeCloseTo(-1);
  });
  it('little-endian 바이트 왕복', () => {
    const src = new Int16Array([1, -2, 300, -32768, 32767]);
    const bytes = int16ToLeBytes(src);
    expect(bytes[0]).toBe(1);
    expect(bytes[1]).toBe(0);
    expect(Array.from(leBytesToInt16(bytes))).toEqual(Array.from(src));
  });
  it('base64 왕복', () => {
    const b = new Uint8Array([0, 1, 2, 250, 255]);
    expect(Array.from(base64ToBytes(bytesToBase64(b)))).toEqual(Array.from(b));
  });
  it('48kHz → 16kHz 리샘플 길이', () => {
    expect(resampleLinear(new Float32Array(4800), 48000, 16000).length).toBe(1600);
  });
  it('청크: 48kHz 입력을 16kHz 100ms(1,600샘플) 단위로', () => {
    const c = new PcmChunker(48000, 16000, 100);
    const out1 = c.push(new Float32Array(3000));
    expect(out1).toHaveLength(0);
    const out2 = c.push(new Float32Array(3000));
    expect(out2).toHaveLength(1);
    expect(out2[0].length).toBe(1600);
    expect(c.expectedOutSamples).toBe(1600);
  });
  it('RMS', () => {
    expect(rms(new Float32Array([0.5, -0.5]))).toBeCloseTo(0.5);
    expect(rms(new Float32Array())).toBe(0);
  });
});

describe('자막 이어 붙이기', () => {
  let n = 0;
  const id = () => ++n;
  it('같은 화자의 조각은 번갈아 도착해도 한 줄로 이어 붙임', () => {
    let l: TranscriptEntry[] = [];
    l = appendTranscript(l, 'user', { text: '안녕', finished: false }, id);
    l = appendTranscript(l, 'user', { text: '하세요', finished: true }, id);
    expect(l).toHaveLength(1);
    expect(l[0].text).toBe('안녕하세요');
    expect(l[0].final).toBe(true);
    l = appendTranscript(l, 'ai', { text: 'Hi', finished: false, languageCode: 'en' }, id);
    l = appendTranscript(l, 'user', { text: '또', finished: false }, id);
    l = appendTranscript(l, 'ai', { text: ' there', finished: true }, id);
    expect(l).toHaveLength(3);
    expect(l[1].text).toBe('Hi there');
    expect(l[1].final).toBe(true);
    expect(l[2].final).toBe(false);
    expect(closeAll(l).every((e) => e.final)).toBe(true);
  });
});

describe('서버 메시지 해석', () => {
  it('오디오·자막·끼어들기·턴 완료를 각각 전달', () => {
    const h = { onAudio: vi.fn(), onInputTranscript: vi.fn(), onOutputTranscript: vi.fn(), onInterrupted: vi.fn(), onTurnComplete: vi.fn(), onSetupComplete: vi.fn() };
    dispatchServerMessage({ setupComplete: {} }, h);
    dispatchServerMessage(
      {
        serverContent: {
          modelTurn: { parts: [{ inlineData: { data: 'AAA=' } }] },
          inputTranscription: { text: 'a', finished: true, languageCode: 'ko' },
          outputTranscription: { text: 'b', finished: false },
          interrupted: true,
          turnComplete: true,
        },
      },
      h,
    );
    expect(h.onSetupComplete).toHaveBeenCalledOnce();
    expect(h.onAudio).toHaveBeenCalledWith('AAA=');
    expect(h.onInputTranscript).toHaveBeenCalledWith({ text: 'a', finished: true, languageCode: 'ko' });
    expect(h.onOutputTranscript).toHaveBeenCalledOnce();
    expect(h.onInterrupted).toHaveBeenCalledOnce();
    expect(h.onTurnComplete).toHaveBeenCalledOnce();
  });
});

describe('시스템 지시문 조립', () => {
  it('모든 프리셋이 역할·규칙·안전 문구를 포함', () => {
    expect(TUTOR_PRESETS).toHaveLength(7);
    for (const p of TUTOR_PRESETS) {
      const s = buildSystemInstruction(defaultSettings(p.id));
      expect(s).toContain(p.role);
      for (const r of p.rules) expect(s).toContain(r);
      expect(s).toContain('개인정보');
      expect(s.length).toBeLessThan(12000);
    }
  });
  it('추가 규칙 줄 단위 반영', () => {
    const s = buildSystemInstruction({ ...defaultSettings(), extraRules: '- 3주차 범위만\n교재 용어 사용' });
    expect(s).toContain('- 3주차 범위만');
    expect(s).toContain('- 교재 용어 사용');
  });
});

describe('Live setup', () => {
  const base = { lab: 'live' as const, systemInstruction: 'x', voiceName: 'Fola', thinkingLevel: 'MINIMAL' as const, proactiveVideo: false, inputTranscription: true, outputTranscription: false };
  it('MINIMAL이면 thinkingConfig 생략, 그 외에는 포함', () => {
    expect(buildLiveSetup(base).generationConfig.thinkingConfig).toBeUndefined();
    expect(buildLiveSetup({ ...base, thinkingLevel: 'HIGH' }).generationConfig.thinkingConfig).toEqual({ thinkingLevel: 'HIGH' });
  });
  it('자막·Proactive Video 옵션', () => {
    const s = buildLiveSetup({ ...base, proactiveVideo: true });
    expect(s.inputAudioTranscription).toEqual({});
    expect(s.outputAudioTranscription).toBeUndefined();
    expect(s.proactivity).toEqual({ proactiveVideo: true });
    expect(s.model).toBe('models/gemini-4-live');
  });
  it('음성 복제 ID 거부', () => {
    expect(LiveOptionsSchema.safeParse({ ...base, voiceName: 'voice_abc' }).success).toBe(false);
    expect(TranslateOptionsSchema.safeParse({ lab: 'translate', targetLanguageCode: 'en', echoTargetLanguage: false, voiceName: 'voicekey_1', systemInstruction: '' }).success).toBe(false);
  });
  it('Translate: 항상 프리셋 음성과 translationConfig', () => {
    const s = buildLiveSetup({ lab: 'translate', targetLanguageCode: 'vi', echoTargetLanguage: false, voiceName: 'Kore', systemInstruction: '' });
    expect(s.generationConfig.speechConfig).toEqual({ voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } });
    expect(s.generationConfig.translationConfig).toEqual({ targetLanguageCode: 'vi', echoTargetLanguage: false });
    expect(s.systemInstruction).toBeUndefined();
    expect(s.model).toBe('models/gemini-4-live-translate');
  });
  it('Translate: 지원하지 않는 언어 거부', () => {
    expect(TranslateOptionsSchema.safeParse({ lab: 'translate', targetLanguageCode: 'xx-YY', echoTargetLanguage: false, voiceName: 'Kore', systemInstruction: '' }).success).toBe(false);
  });
});
