/**
 * 이 사이트의 Netlify Function 호출 (토큰 발급·키 확인)
 * 🔴 API 키는 HTTPS POST 본문으로만 보냅니다. URL·쿼리·저장소에 넣지 않습니다.
 */
import type { RealtimeOptions, LiveSetup } from './liveSetup';
import { ApiError, apiErrorFromResponse, friendly, type ApiErrorBody } from '../utils/errorMapper';
import type { LabId } from '../config/models';

export async function postApi<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new ApiError(friendly('OFFLINE'), 0);
  let res: Response;
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'same-origin',
      cache: 'no-store',
      signal,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    throw new ApiError(friendly('NETWORK', 'FETCH_FAILED'), 0);
  }
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) throw apiErrorFromResponse(res.status, data as ApiErrorBody);
  return data as T;
}

export interface LiveTokenResponse {
  lab: 'live' | 'translate';
  token: string;
  expiresAt: string;
  setup: LiveSetup;
}
export interface GenieTokenResponse {
  lab: 'genie';
  interactionId: string;
  token: string;
  expiresAt: string;
}

export const requestLiveToken = (apiKey: string, options: RealtimeOptions) =>
  postApi<LiveTokenResponse>('/api/token', { apiKey, lab: options.lab, options });

export const requestGenieToken = (apiKey: string) =>
  postApi<GenieTokenResponse>('/api/token', { apiKey, lab: 'genie' });

export interface CheckKeyResult {
  results: Array<{ lab: LabId; httpStatus: number; googleStatus: string | null; googleReason: string | null }>;
}
export const checkKey = (apiKey: string) => postApi<CheckKeyResult>('/api/check-key', { apiKey });
