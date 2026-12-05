/**
 * Decision 1 응답 해석(사이트 계산값)
 * - 점수 질문의 "주 점수"는 가장 확률이 높은 수준(최빈 수준)
 * - 공식 응답의 score(기댓값)는 참고값으로 함께 표시
 * - 가중 평균은 각 점수 질문을 0~100으로 환산한 뒤 가중치로 평균
 */
import type { Answer, ScoreAnswer } from '../types/decisionApi';
import { DEFAULT_REVIEW_THRESHOLD, type DecisionQuestion } from '../types/decision';

/** 확률이 가장 높은 수준 인덱스(동률이면 낮은 인덱스) */
export function modeLevel(a: Pick<ScoreAnswer, 'probabilities'>): number {
  let best = -1;
  let bestP = -Infinity;
  for (const [k, p] of Object.entries(a.probabilities)) {
    const i = Number(k);
    if (!Number.isInteger(i)) continue;
    if (p > bestP || (p === bestP && i < best)) {
      best = i;
      bestP = p;
    }
  }
  return best;
}

/** 확률로 기댓값 계산(응답 score 검증·예시 모드용) */
export function expectedValue(probabilities: Record<string, number>): number {
  let s = 0;
  let total = 0;
  for (const [k, p] of Object.entries(probabilities)) {
    const i = Number(k);
    if (!Number.isFinite(i)) continue;
    s += i * p;
    total += p;
  }
  return total > 0 ? s / total : 0;
}

/** 0~(n-1) 수준을 0~100으로 */
export function toPercent(level: number, levelCount: number): number {
  if (levelCount <= 1) return 0;
  return (level / (levelCount - 1)) * 100;
}

export function needsReview(a: Answer, q?: Pick<DecisionQuestion, 'reviewThreshold'>): boolean {
  return a.confidence < (q?.reviewThreshold ?? DEFAULT_REVIEW_THRESHOLD);
}

export interface WeightedSummary {
  /** 0~100, 점수 질문이 없으면 null */
  weightedPercent: number | null;
  /** 기댓값 기준 0~100 (참고) */
  weightedPercentEV: number | null;
  reviewKeys: string[];
}

export function summarize(questions: DecisionQuestion[], answers: Record<string, Answer>): WeightedSummary {
  let wSum = 0;
  let acc = 0;
  let accEv = 0;
  const reviewKeys: string[] = [];
  for (const q of questions) {
    const a = answers[q.key];
    if (!a) continue;
    if (needsReview(a, q)) reviewKeys.push(q.key);
    if (q.type === 'score' && a.type === 'score') {
      const n = q.levels?.length ?? Object.keys(a.probabilities).length;
      const w = q.weight ?? 1;
      if (w <= 0) continue;
      wSum += w;
      acc += w * toPercent(modeLevel(a), n);
      accEv += w * toPercent(a.score, n);
    }
  }
  return {
    weightedPercent: wSum > 0 ? acc / wSum : null,
    weightedPercentEV: wSum > 0 ? accEv / wSum : null,
    reviewKeys,
  };
}

/** noul 확률을 "예/아니요" 문구로 (0.5 기준) */
export function noulLabel(p: number): '예' | '아니요' {
  return p >= 0.5 ? '예' : '아니요';
}

export const pct = (p: number, digits = 0): string => `${(p * 100).toFixed(digits)}%`;
