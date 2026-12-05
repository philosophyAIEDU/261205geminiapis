/**
 * Gemini Decision 1 호출 서비스
 * 출처: https://aistudio.google.com/docs/decisions-api (2026-12-05 확인)
 * - 기본: 이 사이트 Netlify Function(/api/decisions) 경유
 * - 선택: 브라우저 직접 호출(큰 파일용, Google이 CORS 허용) — 키는 헤더(x-goog-api-key)로만 전송
 * - 🔴 SDK는 기본 자동 재시도가 있어 사용하지 않고 fetch로 1회만 호출합니다.
 * - 🔴 generateContent로 대체하지 않습니다.
 */
import { MODEL_IDS, REST_BASE } from '../config/models';
import { DecisionResponseSchema, type ApiQuestion, type DecisionRequestBody, type DecisionResponse, type InputBlock } from '../types/decisionApi';
import type { DecisionQuestion } from '../types/decision';
import { ApiError, apiErrorFromResponse, friendly, kindFromHttp, sanitizeCloseReason } from '../utils/errorMapper';
import { postApi } from './authService';

export type CallMode = 'proxy' | 'direct';

/** 내부 질문 → 공식 questions 객체 */
export function toApiQuestions(qs: DecisionQuestion[]): Record<string, ApiQuestion> {
  const out: Record<string, ApiQuestion> = {};
  for (const q of qs) {
    if (q.type === 'noul') {
      const criteria: { true_description?: string; false_description?: string } = {};
      if (q.trueDescription?.trim()) criteria.true_description = q.trueDescription.trim();
      if (q.falseDescription?.trim()) criteria.false_description = q.falseDescription.trim();
      out[q.key] = { type: 'noul', instructions: q.instructions, ...(Object.keys(criteria).length ? { criteria } : {}) };
    } else if (q.type === 'choice') {
      out[q.key] = { type: 'choice', instructions: q.instructions, criteria: Object.fromEntries((q.options ?? []).map((o) => [o.id, o.description])) };
    } else {
      out[q.key] = { type: 'score', instructions: q.instructions, criteria: [...(q.levels ?? [])] };
    }
  }
  return out;
}

export function buildRequest(input: string | InputBlock[], qs: DecisionQuestion[]): DecisionRequestBody {
  return { input, questions: toApiQuestions(qs) };
}

export interface DecisionResult {
  response: DecisionResponse;
  raw: unknown;
  elapsedMs: number;
}

function parseResponse(raw: unknown, elapsedMs: number): DecisionResult {
  const r = DecisionResponseSchema.safeParse(raw);
  if (!r.success) {
    throw new ApiError(friendly('SCHEMA', 'DECISION_RESPONSE_SCHEMA'), 200, raw);
  }
  if (r.data.prompt_feedback?.block_reason) {
    throw new ApiError(friendly('SAFETY', r.data.prompt_feedback.block_reason, r.data.prompt_feedback.block_reason_message), 200, raw);
  }
  return { response: r.data, raw, elapsedMs };
}

/** 판단 요청 1건 (자동 재시도 없음) */
export async function runDecision(apiKey: string, body: DecisionRequestBody, opts: { mode?: CallMode; signal?: AbortSignal } = {}): Promise<DecisionResult> {
  const mode = opts.mode ?? 'proxy';
  if (mode === 'proxy') {
    const r = await postApi<{ response: unknown; elapsedMs: number }>('/api/decisions', { apiKey, request: body }, opts.signal);
    return parseResponse(r.response, r.elapsedMs);
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new ApiError(friendly('OFFLINE'), 0);
  const started = performance.now();
  let res: Response;
  try {
    res = await fetch(`${REST_BASE}/decisions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ model: MODEL_IDS.decision, ...body }),
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: opts.signal,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    throw new ApiError(friendly('NETWORK', 'DIRECT_FETCH_FAILED'), 0);
  }
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const g = (data as { error?: { status?: string; message?: string; details?: Array<{ reason?: string }> } } | null)?.error;
    const code = g?.details?.find((d) => d.reason)?.reason ?? g?.status ?? `HTTP_${res.status}`;
    const kind = kindFromHttp(res.status, code, g?.message);
    if (kind === 'UNKNOWN') throw apiErrorFromResponse(res.status, null);
    const m = sanitizeCloseReason(g?.message);
    throw new ApiError(friendly(kind, `${res.status} ${code}`, m ? `Google 메시지: "${m}"` : undefined), res.status);
  }
  return parseResponse(data, Math.round(performance.now() - started));
}

/** 파일 → base64 (data: 접두어 제외) */
export function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(r.error ?? new Error('파일을 읽지 못했습니다.'));
    r.onload = () => {
      const s = String(r.result);
      resolve(s.slice(s.indexOf(',') + 1));
    };
    r.readAsDataURL(file);
  });
}
