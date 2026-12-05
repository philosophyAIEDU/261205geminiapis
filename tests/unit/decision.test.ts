import { describe, expect, it } from 'vitest';
import { buildRequest, toApiQuestions } from '../../src/services/decisionService';
import { DecisionRequestBodySchema, DecisionResponseSchema } from '../../src/types/decisionApi';
import { QuestionSetSchema, type DecisionQuestion } from '../../src/types/decision';
import { CRITERIA_TEMPLATES, RUBRIC_TEMPLATE } from '../../src/data/decisionTemplates';
import { expectedValue, modeLevel, needsReview, summarize, toPercent } from '../../src/utils/scoring';
import { mockDecision } from '../../src/mocks/decisionMock';
import { resolveMime } from '../../src/utils/mediaTypes';

describe('toApiQuestions — 공식 criteria 형식 변환', () => {
  it('noul: 설명이 없으면 criteria를 생략한다', () => {
    const q: DecisionQuestion = { key: 'a', label: 'A', type: 'noul', instructions: '질문?' };
    expect(toApiQuestions([q])).toEqual({ a: { type: 'noul', instructions: '질문?' } });
  });
  it('noul: true/false_description', () => {
    const q: DecisionQuestion = { key: 'a', label: 'A', type: 'noul', instructions: 'Q', trueDescription: ' 예 ', falseDescription: '' };
    expect(toApiQuestions([q]).a).toEqual({ type: 'noul', instructions: 'Q', criteria: { true_description: '예' } });
  });
  it('choice: 보기 ID → 설명 맵', () => {
    const q: DecisionQuestion = { key: 'c', label: 'C', type: 'choice', instructions: 'Q', options: [{ id: 'x', description: 'X' }, { id: 'y', description: 'Y' }] };
    expect(toApiQuestions([q]).c).toEqual({ type: 'choice', instructions: 'Q', criteria: { x: 'X', y: 'Y' } });
  });
  it('score: 낮음→높음 문자열 배열', () => {
    const q: DecisionQuestion = { key: 's', label: 'S', type: 'score', instructions: 'Q', levels: ['낮음', '높음'] };
    expect(toApiQuestions([q]).s).toEqual({ type: 'score', instructions: 'Q', criteria: ['낮음', '높음'] });
  });
  it('모든 템플릿이 공식 요청 스키마를 통과한다', () => {
    for (const t of CRITERIA_TEMPLATES) {
      expect(QuestionSetSchema.safeParse(t).success).toBe(true);
      expect(DecisionRequestBodySchema.safeParse(buildRequest('글', t.questions)).success).toBe(true);
    }
  });
});

describe('QuestionSetSchema — JSON 가져오기 검증', () => {
  it('보기가 1개인 choice 거부', () => {
    const bad = { version: 1, name: 'x', questions: [{ key: 'c', label: 'C', type: 'choice', instructions: 'Q', options: [{ id: 'a', description: 'A' }] }] };
    expect(QuestionSetSchema.safeParse(bad).success).toBe(false);
  });
  it('질문 키 중복 거부', () => {
    const q = { key: 'k', label: 'K', type: 'noul', instructions: 'Q' };
    expect(QuestionSetSchema.safeParse({ version: 1, name: 'x', questions: [q, q] }).success).toBe(false);
  });
  it('허용되지 않는 키 문자 거부', () => {
    expect(QuestionSetSchema.safeParse({ version: 1, name: 'x', questions: [{ key: '한글', label: 'K', type: 'noul', instructions: 'Q' }] }).success).toBe(false);
  });
});

describe('scoring — 사이트 계산값', () => {
  const a = { type: 'score' as const, score: 2.99, probabilities: { '0': 0, '1': 0, '2': 0.01, '3': 0.99 }, legend: {}, confidence: 0.99 };
  it('최빈 수준', () => expect(modeLevel(a)).toBe(3));
  it('동률이면 낮은 수준', () => expect(modeLevel({ probabilities: { '0': 0.5, '1': 0.5 } })).toBe(0));
  it('기댓값', () => expect(expectedValue(a.probabilities)).toBeCloseTo(2.99, 5));
  it('0~100 환산', () => {
    expect(toPercent(3, 4)).toBe(100);
    expect(toPercent(0, 4)).toBe(0);
    expect(toPercent(1, 1)).toBe(0);
  });
  it('검토 필요 기준', () => {
    expect(needsReview({ type: 'noul', noul: 0.6, confidence: 0.6 }, { reviewThreshold: 0.7 })).toBe(true);
    expect(needsReview({ type: 'noul', noul: 0.9, confidence: 0.9 })).toBe(false);
  });
  it('가중 평균', () => {
    const qs: DecisionQuestion[] = [
      { key: 'x', label: 'X', type: 'score', instructions: 'Q', levels: ['a', 'b', 'c'], weight: 3 },
      { key: 'y', label: 'Y', type: 'score', instructions: 'Q', levels: ['a', 'b', 'c'], weight: 1 },
    ];
    const s = summarize(qs, {
      x: { type: 'score', score: 2, probabilities: { '0': 0, '1': 0, '2': 1 }, legend: {}, confidence: 1 },
      y: { type: 'score', score: 0, probabilities: { '0': 1, '1': 0, '2': 0 }, legend: {}, confidence: 1 },
    });
    expect(s.weightedPercent).toBe(75);
  });
});

describe('예시 모드 가짜 응답', () => {
  it('공식 응답 스키마 형식을 따르고 결정적이다', () => {
    const r1 = mockDecision('가상 과제', RUBRIC_TEMPLATE.questions);
    const r2 = mockDecision('가상 과제', RUBRIC_TEMPLATE.questions);
    expect(DecisionResponseSchema.safeParse(r1).success).toBe(true);
    expect(r1).toEqual(r2);
    expect(r1.usage?.total_output_tokens).toBe(0);
  });
});

describe('공식 MIME 형식 맞추기', () => {
  it.each([
    ['a.mov', 'video/quicktime', 'video/mov'],
    ['a.m4a', 'audio/x-m4a', 'audio/m4a'],
    ['a.pdf', 'application/pdf', 'application/pdf'],
    ['a.jpg', '', 'image/jpeg'],
  ])('%s', (name, type, want) => expect(resolveMime(name, type)?.mime).toBe(want));
  it('미지원 형식은 null', () => expect(resolveMime('a.docx', 'application/msword')).toBeNull());
});
