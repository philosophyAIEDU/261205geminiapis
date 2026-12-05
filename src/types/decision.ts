/**
 * 이 사이트 내부에서 쓰는 "판단 질문" 형식.
 * 화면 편집이 쉽도록 공식 형식(criteria)과 분리하고, 호출 직전에 decisionService.toApiQuestions()로 변환합니다.
 */
import { z } from 'zod';
import { QUESTION_KEY_RE } from './decisionApi';

export const QuestionTypeSchema = z.enum(['noul', 'choice', 'score']);
export type QuestionType = z.infer<typeof QuestionTypeSchema>;

export const ChoiceOptionSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/, '선택지 ID는 영문·숫자·_·- 1~64자'),
  description: z.string().min(1, '선택지 설명을 입력해 주세요.').max(2000),
});

export const DecisionQuestionSchema = z
  .object({
    key: z.string().regex(QUESTION_KEY_RE, '질문 키는 영문·숫자·_·- 1~64자'),
    label: z.string().min(1, '화면에 보일 이름을 입력해 주세요.').max(100),
    type: QuestionTypeSchema,
    instructions: z.string().min(1, '질문(지시문)을 입력해 주세요.').max(20_000),
    trueDescription: z.string().max(2000).optional(),
    falseDescription: z.string().max(2000).optional(),
    options: z.array(ChoiceOptionSchema).optional(),
    levels: z.array(z.string().min(1, '수준 설명이 비어 있습니다.').max(2000)).optional(),
    /** 가중 평균 계산용(점수 질문) */
    weight: z.number().min(0).max(100).optional(),
    /** 이 값보다 신뢰도가 낮으면 "교수님 검토 필요" */
    reviewThreshold: z.number().min(0).max(1).optional(),
  })
  .superRefine((q, ctx) => {
    if (q.type === 'choice') {
      const n = q.options?.length ?? 0;
      if (n < 2 || n > 255) ctx.addIssue({ code: 'custom', message: '선택 질문은 선택지가 2~255개여야 합니다.', path: ['options'] });
      const ids = new Set(q.options?.map((o) => o.id));
      if (ids.size !== n) ctx.addIssue({ code: 'custom', message: '선택지 ID가 중복되었습니다.', path: ['options'] });
    }
    if (q.type === 'score') {
      const n = q.levels?.length ?? 0;
      if (n < 2 || n > 255) ctx.addIssue({ code: 'custom', message: '점수 질문은 수준이 2~255개여야 합니다.', path: ['levels'] });
    }
  });
export type DecisionQuestion = z.infer<typeof DecisionQuestionSchema>;

export const QuestionSetSchema = z
  .object({
    version: z.literal(1),
    name: z.string().min(1).max(100),
    questions: z.array(DecisionQuestionSchema).min(1, '질문이 1개 이상 필요합니다.').max(1000, '질문은 최대 1,000개입니다.'),
  })
  .superRefine((s, ctx) => {
    const keys = s.questions.map((q) => q.key);
    if (new Set(keys).size !== keys.length) ctx.addIssue({ code: 'custom', message: '질문 키가 중복되었습니다.', path: ['questions'] });
  });
export type QuestionSet = z.infer<typeof QuestionSetSchema>;

export const DEFAULT_REVIEW_THRESHOLD = 0.7;
