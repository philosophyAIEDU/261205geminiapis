import { CHECKED_AT, SOURCES } from './sources';
import type { LabId } from './models';

/**
 * 공식 가격 (Standard, 유료 티어, USD). 출처: https://aistudio.google.com/docs/pricing (2026-12-05 확인)
 * 🔴 "예상 비용"은 아래 공식 단가로 계산한 추정치이며 실제 청구액이 아닙니다.
 * 실제 청구액은 Google AI Studio / Cloud 결제 페이지에서 확인해야 합니다.
 */
export interface PriceLine {
  label: string;
  /** 1M 토큰당 USD. 미확인이면 null */
  perMillionTokensUsd: number | null;
  /** 공식 문서가 함께 표기한 분당/초당 환산값 */
  perMinuteUsd?: number | null;
}

export interface PricingInfo {
  lab: LabId;
  freeTier: boolean | null;
  freeTierNote: string;
  input: PriceLine[];
  output: PriceLine[];
  /** 공식 문서가 제시한 실효 단가 요약 (화면 표시용) */
  effectiveRate: string | null;
  /** 실시간 세션 1초당 예상 비용(USD). 정확히 계산 가능한 경우만 */
  perSecondEstimateUsd: number | null;
  dataUseFree: string;
  dataUsePaid: string;
  sourceUrl: string;
  checkedAt: string;
}

const DATA_FREE = '무료 티어: Google이 제품 개선에 사용할 수 있음(사람 검토 포함)';
const DATA_PAID = '유료 티어: 제품 개선에 사용하지 않음(오남용 감지용으로 제한 기간 기록)';

export const PRICING: Record<LabId, PricingInfo> = {
  genie: {
    lab: 'genie',
    freeTier: false,
    freeTierNote: '무료 티어 없음 — 유료 티어 키 전용',
    input: [{ label: '입력(텍스트·참조 이미지)', perMillionTokensUsd: 1.5 }],
    output: [
      { label: '출력(텍스트)', perMillionTokensUsd: 9.0 },
      { label: '출력(영상, 오디오 포함)', perMillionTokensUsd: 17.5 },
    ],
    effectiveRate: '약 $0.10/초 (약 $6.05/분) — 프레임당 240 토큰, 초당 5,760 토큰 기준',
    // 5,760 tokens/s × $17.50 / 1,000,000
    perSecondEstimateUsd: (5760 * 17.5) / 1_000_000,
    dataUseFree: '해당 없음(무료 티어 없음)',
    dataUsePaid: DATA_PAID,
    sourceUrl: `${SOURCES.pricing}#genie-4`,
    checkedAt: CHECKED_AT,
  },
  live: {
    lab: 'live',
    freeTier: true,
    freeTierNote: '무료 티어 사용 가능',
    input: [
      { label: '입력(텍스트)', perMillionTokensUsd: 0.75 },
      { label: '입력(오디오)', perMillionTokensUsd: 3.0, perMinuteUsd: 0.005 },
      { label: '입력(이미지·영상)', perMillionTokensUsd: 1.0, perMinuteUsd: 0.002 },
    ],
    output: [
      { label: '출력(텍스트)', perMillionTokensUsd: 4.5 },
      { label: '출력(오디오)', perMillionTokensUsd: 12.0, perMinuteUsd: 0.018 },
    ],
    effectiveRate: '오디오 입력 약 $0.005/분 + 오디오 출력 약 $0.018/분 (유료 티어)',
    // 실제 발화 시간·사고 토큰에 따라 달라지므로 초당 단가로 확정할 수 없음
    perSecondEstimateUsd: null,
    dataUseFree: DATA_FREE,
    dataUsePaid: DATA_PAID,
    sourceUrl: `${SOURCES.pricing}#gemini-4-live`,
    checkedAt: CHECKED_AT,
  },
  translate: {
    lab: 'translate',
    freeTier: true,
    freeTierNote: '무료 티어 사용 가능',
    input: [{ label: '입력(오디오)', perMillionTokensUsd: 3.5, perMinuteUsd: 0.0053 }],
    output: [{ label: '출력(오디오)', perMillionTokensUsd: 21.0, perMinuteUsd: 0.0315 }],
    effectiveRate: '약 $0.0368/분 (오디오 1초당 25 토큰 기준, 유료 티어)',
    perSecondEstimateUsd: null,
    dataUseFree: DATA_FREE,
    dataUsePaid: DATA_PAID,
    sourceUrl: `${SOURCES.pricing}#gemini-4-live-translate`,
    checkedAt: CHECKED_AT,
  },
  decision: {
    lab: 'decision',
    freeTier: true,
    freeTierNote: '무료 티어 사용 가능 (분당 200회, 하루 10,000회)',
    input: [{ label: '입력(텍스트·이미지·영상·오디오·PDF)', perMillionTokensUsd: 0.1 }],
    output: [{ label: '출력', perMillionTokensUsd: 0 }],
    effectiveRate: '입력 1M 토큰당 $0.10, 출력 토큰 0 (유료 티어)',
    perSecondEstimateUsd: null,
    dataUseFree: DATA_FREE,
    dataUsePaid: DATA_PAID,
    sourceUrl: `${SOURCES.pricing}#gemini-decision`,
    checkedAt: CHECKED_AT,
  },
};

/** Decision 1 예상 비용(유료 티어 기준). 입력 토큰 수를 알 때만 계산 */
export function estimateDecisionCostUsd(inputTokens: number): number {
  return (inputTokens * (PRICING.decision.input[0].perMillionTokensUsd ?? 0)) / 1_000_000;
}

/** 실시간 세션 예상 비용. 단가를 확정할 수 없으면 null */
export function estimateRealtimeCostUsd(lab: LabId, seconds: number): number | null {
  const rate = PRICING[lab].perSecondEstimateUsd;
  return rate == null ? null : rate * seconds;
}

export const formatUsd = (n: number): string =>
  n < 0.01 ? `$${n.toFixed(4)}` : `$${n.toFixed(2)}`;
