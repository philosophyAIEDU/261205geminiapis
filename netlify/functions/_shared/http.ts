/**
 * Netlify Function 공용 HTTP 도우미.
 * 🔴 요청 본문·헤더·API 키·사용자 입력을 절대 로그로 남기지 않습니다. (logSafe 만 사용)
 */
import { z } from 'zod';

export const MAX_BODY_BYTES = 5.5 * 1024 * 1024; // Netlify 버퍼 요청 한도 6MB 이하

export const API_KEY_SCHEMA = z
  .string()
  .trim()
  .min(20, 'API 키가 너무 짧습니다.')
  .max(256, 'API 키가 너무 깁니다.')
  .regex(/^[A-Za-z0-9._-]+$/, 'API 키에 허용되지 않는 문자가 있습니다.');

export interface ErrorBody {
  error: { code: string; status: number; message: string };
}

const SECURITY_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: SECURITY_HEADERS });
}

export function fail(status: number, code: string, message: string): Response {
  const body: ErrorBody = { error: { code, status, message } };
  return json(body, status);
}

/** 오류 코드와 상태값만 기록합니다. */
export function logSafe(fn: string, code: string, status: number): void {
  // eslint-disable-next-line no-console -- 허용된 유일한 로그: 코드·상태만
  console.error(`[${fn}] ${code} ${status}`);
}

/** 다른 사이트가 이 함수를 프록시로 쓰지 못하도록 같은 출처 요청만 허용 */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true; // 같은 출처 fetch 일부는 Origin 없음
  try {
    const o = new URL(origin);
    const self = new URL(req.url);
    const host = req.headers.get('x-forwarded-host') ?? self.host;
    return o.host === host || o.hostname === 'localhost' || o.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

export async function readJson(req: Request): Promise<unknown> {
  const len = Number(req.headers.get('content-length') ?? '0');
  if (len > MAX_BODY_BYTES) throw new HttpError(413, 'PAYLOAD_TOO_LARGE', '요청이 너무 큽니다(최대 약 5.5MB).');
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) throw new HttpError(413, 'PAYLOAD_TOO_LARGE', '요청이 너무 큽니다(최대 약 5.5MB).');
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, 'INVALID_JSON', '요청 형식이 올바르지 않습니다.');
  }
}

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** 공통 진입점: 메서드·출처 검사, 예외를 안전한 오류 응답으로 변환 */
export function handler(
  name: string,
  fn: (req: Request) => Promise<Response>,
): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    if (req.method !== 'POST') return fail(405, 'METHOD_NOT_ALLOWED', 'POST 요청만 허용됩니다.');
    if (!isSameOrigin(req)) return fail(403, 'FORBIDDEN_ORIGIN', '허용되지 않은 출처입니다.');
    try {
      return await fn(req);
    } catch (e) {
      if (e instanceof HttpError) {
        logSafe(name, e.code, e.status);
        return fail(e.status, e.code, e.message);
      }
      logSafe(name, 'INTERNAL', 500);
      return fail(500, 'INTERNAL', '서버 처리 중 오류가 발생했습니다.');
    }
  };
}
