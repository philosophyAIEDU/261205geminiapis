/**
 * Google Gemini API REST 호출 (자동 재시도 없음).
 * 공식 SDK는 429/5XX에 기본 4회 재시도하므로, 비용이 생길 수 있는 요청은 SDK 대신 이 함수를 씁니다.
 */
import { REST_BASE } from '../../../src/config/models';
import { HttpError } from './http';

export interface GoogleResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  /** Google 오류의 status 문자열 (예: PERMISSION_DENIED). 메시지는 키가 포함될 가능성 때문에 전달하지 않음 */
  googleStatus?: string;
  googleReason?: string;
}

export async function callGoogle<T>(
  apiKey: string,
  path: string,
  init: { method?: 'GET' | 'POST' | 'DELETE'; body?: unknown; timeoutMs?: number } = {},
): Promise<GoogleResult<T>> {
  let res: Response;
  try {
    res = await fetch(`${REST_BASE}${path}`, {
      method: init.method ?? 'POST',
      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: AbortSignal.timeout(init.timeoutMs ?? 25_000),
    });
  } catch (e) {
    const timeout = e instanceof Error && e.name === 'TimeoutError';
    throw new HttpError(504, timeout ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_NETWORK', 'Google API에 연결하지 못했습니다.');
  }
  const parsed: unknown = await res.json().catch(() => null);
  if (res.ok) return { ok: true, status: res.status, data: parsed as T };
  const err = (parsed as { error?: { status?: string; code?: unknown; details?: Array<{ reason?: string }> } } | null)?.error;
  const reason = err?.details?.find((d) => typeof d?.reason === 'string')?.reason;
  return {
    ok: false,
    status: res.status,
    data: parsed as T,
    googleStatus: typeof err?.status === 'string' ? err.status : typeof err?.code === 'string' ? err.code : undefined,
    googleReason: reason,
  };
}

/** 오류 메시지에서 키 문자열·키처럼 보이는 문자열을 지웁니다. */
export function scrub(message: string, apiKey: string): string {
  return message
    .split(apiKey)
    .join('[키 숨김]')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[키 숨김]')
    .replace(/auth_tokens\/[0-9A-Za-z_-]+/g, 'auth_tokens/[숨김]')
    .slice(0, 300);
}

/** Google 오류를 이 사이트의 안전한 오류 응답 형태로 바꿉니다(메시지는 키를 지운 뒤 300자까지만). */
export function upstreamError(r: GoogleResult<unknown>, apiKey: string): HttpError {
  const code = r.googleReason ?? r.googleStatus ?? `HTTP_${r.status}`;
  const raw = (r.data as { error?: { message?: unknown } } | null)?.error?.message;
  const detail = typeof raw === 'string' ? scrub(raw, apiKey) : '';
  return new HttpError(
    r.status,
    `UPSTREAM_${code}`.slice(0, 80),
    detail ? `Google API가 요청을 거절했습니다: ${detail}` : 'Google API가 요청을 거절했습니다.',
  );
}
