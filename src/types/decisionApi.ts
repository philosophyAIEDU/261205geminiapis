/**
 * Decisions API 공식 요청·응답 스키마 (Zod)
 * 출처: https://aistudio.google.com/docs/decisions-api#request , SDK @google/genai 3.7.0 타입 (2026-12-05 확인)
 * 🔴 noul 은 오타가 아닌 공식 타입 이름입니다.
 */
import { z } from 'zod';

export const QUESTION_KEY_RE = /^[A-Za-z0-9_-]{1,64}$/;

const instructions = z.string().min(1, '지시문이 비어 있습니다.').max(20_000);
const optionKey = z
  .string()
  .min(1)
  .max(128)
  .refine((k) => k === k.trim() && ![...k].some((c) => c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f), '선택지 키 앞뒤 공백·제어 문자는 허용되지 않습니다.');

export const NoulQuestionSchema = z.object({
  type: z.literal('noul'),
  instructions,
  criteria: z
    .object({ true_description: z.string().optional(), false_description: z.string().optional() })
    .optional(),
});
export const ChoiceQuestionSchema = z.object({
  type: z.literal('choice'),
  instructions,
  criteria: z
    .record(optionKey, z.string())
    .refine((c) => Object.keys(c).length >= 2 && Object.keys(c).length <= 255, '선택지는 2~255개여야 합니다.'),
});
export const ScoreQuestionSchema = z.object({
  type: z.literal('score'),
  instructions,
  criteria: z.array(z.string().min(1, '평가 수준 설명이 비어 있습니다.')).min(2).max(255),
});
export const QuestionSchema = z.discriminatedUnion('type', [NoulQuestionSchema, ChoiceQuestionSchema, ScoreQuestionSchema]);

const b64 = z.string().min(1);
export const InputBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), text: z.string().min(1) }),
  z.object({ type: z.literal('image'), data: b64, mime_type: z.string(), resolution: z.enum(['low', 'medium', 'high', 'ultra_high']).optional() }),
  z.object({ type: z.literal('audio'), data: b64, mime_type: z.string() }),
  z.object({ type: z.literal('video'), data: b64, mime_type: z.string(), resolution: z.enum(['low', 'medium', 'high']).optional() }),
  z.object({ type: z.literal('document'), data: b64, mime_type: z.literal('application/pdf'), resolution: z.enum(['low', 'medium', 'high']).optional() }),
]);
export type InputBlock = z.infer<typeof InputBlockSchema>;

/** model 은 서버(또는 서비스)가 채웁니다 */
export const DecisionRequestBodySchema = z.object({
  input: z.union([z.string().min(1, '입력이 비어 있습니다.'), z.array(InputBlockSchema).min(1)]),
  questions: z
    .record(z.string().regex(QUESTION_KEY_RE, '질문 키는 영문·숫자·_·- 1~64자'), QuestionSchema)
    .refine((q) => Object.keys(q).length >= 1 && Object.keys(q).length <= 1000, '질문은 1~1,000개여야 합니다.'),
});
export type DecisionRequestBody = z.infer<typeof DecisionRequestBodySchema>;
export type ApiQuestion = z.infer<typeof QuestionSchema>;

const prob = z.number().min(0).max(1);
export const NoulAnswerSchema = z.object({ type: z.literal('noul'), noul: prob, confidence: prob });
export const ChoiceAnswerSchema = z.object({
  type: z.literal('choice'),
  choice: z.string(),
  probabilities: z.record(z.string(), prob),
  confidence: prob,
});
export const ScoreAnswerSchema = z.object({
  type: z.literal('score'),
  score: z.number(),
  probabilities: z.record(z.string(), prob),
  legend: z.record(z.string(), z.string()),
  confidence: prob,
});
export const AnswerSchema = z.discriminatedUnion('type', [NoulAnswerSchema, ChoiceAnswerSchema, ScoreAnswerSchema]);

export const UsageSchema = z
  .object({
    total_input_tokens: z.number().optional(),
    total_output_tokens: z.number().optional(),
    total_tokens: z.number().optional(),
    input_tokens_by_modality: z.array(z.object({ modality: z.string().optional(), tokens: z.number().optional() })).optional(),
  })
  .passthrough();

export const DecisionResponseSchema = z.object({
  answers: z.record(z.string(), AnswerSchema).optional(),
  usage: UsageSchema.optional(),
  prompt_feedback: z.object({ block_reason: z.string().optional(), block_reason_message: z.string().optional() }).optional(),
});

export type NoulAnswer = z.infer<typeof NoulAnswerSchema>;
export type ChoiceAnswer = z.infer<typeof ChoiceAnswerSchema>;
export type ScoreAnswer = z.infer<typeof ScoreAnswerSchema>;
export type Answer = z.infer<typeof AnswerSchema>;
export type DecisionResponse = z.infer<typeof DecisionResponseSchema>;
