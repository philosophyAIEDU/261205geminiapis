/**
 * Live API `setup` 메시지 생성 (순수 함수).
 * - 브라우저: WebSocket 연결 직후 이 setup 을 보냅니다.
 * - Netlify Function: Translate 는 같은 setup 을 임시 토큰의 bidiGenerateContentSetup 에 고정(lock)합니다.
 *   Live 는 공식 예제처럼 고정하지 않습니다(1회용·짧은 만료 토큰).
 * 필드 이름 출처: 공식 예제 geminilive.js, Live Translate 문서 setup 예시 (2026-12-05 확인)
 */
import { z } from 'zod';
import { modelResource } from '../config/models';
import { findLanguage } from '../config/languages';

export const THINKING_LEVELS = ['MINIMAL', 'LOW', 'MEDIUM', 'HIGH'] as const;
export type ThinkingLevel = (typeof THINKING_LEVELS)[number];

/** 공식 예제의 빠른 선택 프리셋 음성 (전체 2,000개 이상) */
export const QUICK_VOICES = ['Fola', 'Puck', 'Charon', 'Kore', 'Fenrir', 'Aoede'] as const;

const voiceName = z
  .string()
  .trim()
  .min(1)
  .max(64)
  // 프리셋 이름만 허용. 음성 복제 ID(voice_..., voicekey_...)는 금지
  .regex(/^[A-Za-z][A-Za-z0-9 _-]*$/, '프리셋 음성 이름만 입력할 수 있습니다.')
  .refine((s) => !/^voice(key)?_/i.test(s), '음성 복제 ID는 사용할 수 없습니다.');

export const LiveOptionsSchema = z.object({
  lab: z.literal('live'),
  systemInstruction: z.string().max(12_000),
  voiceName,
  thinkingLevel: z.enum(THINKING_LEVELS),
  proactiveVideo: z.boolean(),
  inputTranscription: z.boolean(),
  outputTranscription: z.boolean(),
});

export const TranslateOptionsSchema = z.object({
  lab: z.literal('translate'),
  targetLanguageCode: z.string().refine((c) => !!findLanguage(c), '지원하지 않는 언어 코드입니다.'),
  echoTargetLanguage: z.boolean(),
  voiceName,
  /** 번역 안내(용어집·격식)만. 번역 외 작업 지시는 공식적으로 무시될 수 있음 */
  systemInstruction: z.string().max(4_000),
});

export const RealtimeOptionsSchema = z.discriminatedUnion('lab', [LiveOptionsSchema, TranslateOptionsSchema]);

export type LiveOptions = z.infer<typeof LiveOptionsSchema>;
export type TranslateOptions = z.infer<typeof TranslateOptionsSchema>;
export type RealtimeOptions = z.infer<typeof RealtimeOptionsSchema>;

export interface LiveSetup {
  model: string;
  generationConfig: Record<string, unknown>;
  systemInstruction?: { parts: Array<{ text: string }> };
  inputAudioTranscription?: Record<string, never>;
  outputAudioTranscription?: Record<string, never>;
  proactivity?: { proactiveVideo: boolean };
  realtimeInputConfig?: Record<string, unknown>;
}

const voiceConfig = (name: string) => ({ voiceConfig: { prebuiltVoiceConfig: { voiceName: name } } });

export function buildLiveSetup(o: RealtimeOptions): LiveSetup {
  if (o.lab === 'translate') {
    const setup: LiveSetup = {
      model: modelResource('translate'),
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      generationConfig: {
        responseModalities: ['AUDIO'],
        // 🔴 항상 프리셋 음성 지정 → 기본 "즉시 음성 복제"를 사용하지 않음
        speechConfig: voiceConfig(o.voiceName),
        translationConfig: {
          targetLanguageCode: o.targetLanguageCode,
          echoTargetLanguage: o.echoTargetLanguage,
        },
      },
    };
    if (o.systemInstruction.trim()) setup.systemInstruction = { parts: [{ text: o.systemInstruction.trim() }] };
    return setup;
  }
  const generationConfig: Record<string, unknown> = {
    responseModalities: ['AUDIO'],
    speechConfig: voiceConfig(o.voiceName),
  };
  // 공식: MINIMAL(기본)일 때는 thinkingConfig 생략
  if (o.thinkingLevel !== 'MINIMAL') generationConfig.thinkingConfig = { thinkingLevel: o.thinkingLevel };
  const setup: LiveSetup = {
    model: modelResource('live'),
    generationConfig,
    systemInstruction: { parts: [{ text: o.systemInstruction }] },
    realtimeInputConfig: {
      // 공식 예제 기본값. Proactive Video 는 이 turnCoverage 가 필요
      turnCoverage: 'TURN_INCLUDES_AUDIO_ACTIVITY_AND_ALL_VIDEO',
    },
  };
  if (o.inputTranscription) setup.inputAudioTranscription = {};
  if (o.outputTranscription) setup.outputAudioTranscription = {};
  if (o.proactiveVideo) setup.proactivity = { proactiveVideo: true };
  return setup;
}
