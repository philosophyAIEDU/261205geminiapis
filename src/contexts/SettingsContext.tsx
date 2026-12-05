/**
 * 실습 환경 설정 — 메모리(현재 탭)에만 유지합니다.
 * - 큰 글자 모드, "다시 묻지 않기"(탭 세션 동안), 사용량 한도, 실험실별 요청 수
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { LabId } from '../config/models';

export interface UsageLimits {
  /** 실시간 세션 기본 시간(초) */
  defaultSessionSec: number;
  /** 세션당 최대 시간(초) — 공식 상한 이하로 클램프 */
  maxSessionSec: number;
  /** 실험실별 최대 요청 수 (탭 세션 동안) */
  maxRequestsPerLab: number;
}

interface SettingsState {
  largeText: boolean;
  setLargeText: (v: boolean) => void;
  skipConfirm: Record<LabId, boolean>;
  setSkipConfirm: (lab: LabId, v: boolean) => void;
  limits: UsageLimits;
  setLimits: (l: UsageLimits) => void;
  requestCounts: Record<LabId, number>;
  addRequests: (lab: LabId, n?: number) => void;
  canRequest: (lab: LabId, n?: number) => boolean;
}

const Ctx = createContext<SettingsState | null>(null);
const zero = { genie: 0, live: 0, translate: 0, decision: 0 };

export const DEFAULT_LIMITS: UsageLimits = { defaultSessionSec: 60, maxSessionSec: 300, maxRequestsPerLab: 200 };

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [largeText, setLargeText] = useState(false);
  const [skipConfirm, setSkip] = useState<Record<LabId, boolean>>({ genie: false, live: false, translate: false, decision: false });
  const [limits, setLimits] = useState<UsageLimits>(DEFAULT_LIMITS);
  const [requestCounts, setCounts] = useState<Record<LabId, number>>(zero);

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
  }, [largeText]);

  const setSkipConfirm = useCallback((lab: LabId, v: boolean) => setSkip((p) => ({ ...p, [lab]: v })), []);
  const addRequests = useCallback((lab: LabId, n = 1) => setCounts((p) => ({ ...p, [lab]: p[lab] + n })), []);
  const canRequest = useCallback(
    (lab: LabId, n = 1) => requestCounts[lab] + n <= limits.maxRequestsPerLab,
    [requestCounts, limits.maxRequestsPerLab],
  );

  const value = useMemo(
    () => ({ largeText, setLargeText, skipConfirm, setSkipConfirm, limits, setLimits, requestCounts, addRequests, canRequest }),
    [largeText, skipConfirm, setSkipConfirm, limits, requestCounts, addRequests, canRequest],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings(): SettingsState {
  const v = useContext(Ctx);
  if (!v) throw new Error('SettingsProvider 안에서만 사용할 수 있습니다.');
  return v;
}
