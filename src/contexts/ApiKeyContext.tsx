/**
 * API 키 보관소 — 🔴 React 메모리(useState)에만 보관합니다.
 * localStorage / sessionStorage / IndexedDB / 쿠키 / URL 사용 금지. 새로고침하면 다시 입력합니다.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { z } from 'zod';
import { LAB_IDS, type LabId } from '../config/models';
import { checkKey as checkKeyApi } from '../services/authService';
import { ApiError, modelStatusFromCheck, type FriendlyError, type ModelStatus } from '../utils/errorMapper';

/** 형식 사전 검사(길이·문자). 형식이 맞아도 유효한 키라는 뜻은 아닙니다. */
export const ApiKeyFormat = z
  .string()
  .trim()
  .min(20, '키가 너무 짧습니다. 전체를 복사했는지 확인해 주세요.')
  .max(256, '키가 너무 깁니다.')
  .regex(/^[A-Za-z0-9._-]+$/, '키에 공백이나 허용되지 않는 문자가 있습니다.');

type StatusMap = Record<LabId, ModelStatus>;
const initialStatus = (): StatusMap =>
  Object.fromEntries(LAB_IDS.map((l) => [l, 'UNCHECKED'])) as StatusMap;

interface ApiKeyState {
  apiKey: string | null;
  hasKey: boolean;
  setApiKey: (key: string) => { ok: true } | { ok: false; message: string };
  clearApiKey: () => void;
  modelStatus: StatusMap;
  checking: boolean;
  checkError: FriendlyError | null;
  checkedAt: Date | null;
  checkConnection: () => Promise<void>;
  /** 실행 중 확인된 상태(예: 결제 필요)를 반영 */
  reportStatus: (lab: LabId, s: ModelStatus) => void;
}

const Ctx = createContext<ApiKeyState | null>(null);

export function ApiKeyProvider({ children }: { children: ReactNode }) {
  const [apiKey, setKey] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<StatusMap>(initialStatus);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<FriendlyError | null>(null);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);

  const setApiKey = useCallback((key: string) => {
    const r = ApiKeyFormat.safeParse(key);
    if (!r.success) return { ok: false as const, message: r.error.issues[0]?.message ?? '형식이 올바르지 않습니다.' };
    setKey(r.data);
    setModelStatus(initialStatus());
    setCheckError(null);
    setCheckedAt(null);
    return { ok: true as const };
  }, []);

  const clearApiKey = useCallback(() => {
    setKey(null);
    setModelStatus(initialStatus());
    setCheckError(null);
    setCheckedAt(null);
  }, []);

  const checkConnection = useCallback(async () => {
    if (!apiKey) return;
    setChecking(true);
    setCheckError(null);
    try {
      const r = await checkKeyApi(apiKey);
      const next = initialStatus();
      for (const x of r.results) next[x.lab] = modelStatusFromCheck(x.httpStatus, x.googleReason ?? x.googleStatus);
      setModelStatus(next);
      setCheckedAt(new Date());
    } catch (e) {
      if (e instanceof ApiError) setCheckError(e.friendlyError);
      setModelStatus(Object.fromEntries(LAB_IDS.map((l) => [l, 'ERROR'])) as StatusMap);
    } finally {
      setChecking(false);
    }
  }, [apiKey]);

  const reportStatus = useCallback((lab: LabId, s: ModelStatus) => {
    setModelStatus((prev) => ({ ...prev, [lab]: s }));
  }, []);

  const value = useMemo<ApiKeyState>(
    () => ({ apiKey, hasKey: !!apiKey, setApiKey, clearApiKey, modelStatus, checking, checkError, checkedAt, checkConnection, reportStatus }),
    [apiKey, setApiKey, clearApiKey, modelStatus, checking, checkError, checkedAt, checkConnection, reportStatus],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApiKey(): ApiKeyState {
  const v = useContext(Ctx);
  if (!v) throw new Error('ApiKeyProvider 안에서만 사용할 수 있습니다.');
  return v;
}
