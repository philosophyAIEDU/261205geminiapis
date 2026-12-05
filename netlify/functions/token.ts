/**
 * POST /api/token — 임시 인증 토큰 발급
 * - live / translate: POST /v1beta/auth_tokens (1회 사용, 짧은 만료, setup 고정)
 *   출처: https://aistudio.google.com/docs/live-api/ephemeral-tokens
 * - genie: POST /v1beta/interactions → POST /v1beta/interactions/{id}/auth_tokens
 *   출처: https://aistudio.google.com/docs/genie (Quickstart: Backend endpoint)
 * 🔴 받은 API 키는 이 함수의 지역 변수에만 있고, 응답 후 사라집니다. 저장·로그 없음.
 */
import { z } from 'zod';
import { MODEL_IDS } from '../../src/config/models';
import { RealtimeOptionsSchema, buildLiveSetup } from '../../src/services/liveSetup';
import { API_KEY_SCHEMA, HttpError, handler, json, readJson } from './_shared/http';
import { callGoogle, upstreamError } from './_shared/google';

const BodySchema = z.union([
  z.object({ apiKey: API_KEY_SCHEMA, lab: z.literal('genie') }),
  z.object({ apiKey: API_KEY_SCHEMA, lab: z.enum(['live', 'translate']), options: RealtimeOptionsSchema }),
]);

/** 세션 상한(10분) + 여유 2분. 새 세션 시작은 1분 안에만 가능 */
const TOKEN_TTL_MS = 12 * 60 * 1000;
const NEW_SESSION_TTL_MS = 60 * 1000;
const GENIE_TOKEN_TTL_MS = 5 * 60 * 1000;

export default handler('token', async (req) => {
  const parsed = BodySchema.safeParse(await readJson(req));
  if (!parsed.success) throw new HttpError(400, 'INVALID_REQUEST', '요청 값이 올바르지 않습니다.');
  const body = parsed.data;
  const now = Date.now();

  if (body.lab === 'genie') {
    const created = await callGoogle<{ id?: string }>(body.apiKey, '/interactions', {
      body: { model: MODEL_IDS.genie },
    });
    if (!created.ok || !created.data?.id) throw upstreamError(created, body.apiKey);
    const interactionId = created.data.id;
    const expireTime = new Date(now + GENIE_TOKEN_TTL_MS).toISOString();
    const tok = await callGoogle<{ auth_token?: string; expires_at?: string }>(
      body.apiKey,
      `/interactions/${encodeURIComponent(interactionId)}/auth_tokens`,
      { body: { expire_time: expireTime } },
    );
    if (!tok.ok || !tok.data?.auth_token) throw upstreamError(tok, body.apiKey);
    return json({ lab: 'genie', interactionId, token: tok.data.auth_token, expiresAt: tok.data.expires_at ?? expireTime });
  }

  if (body.options.lab !== body.lab) throw new HttpError(400, 'INVALID_REQUEST', '실험실 종류가 일치하지 않습니다.');
  const setup = buildLiveSetup(body.options);
  const expireTime = new Date(now + TOKEN_TTL_MS).toISOString();
  const r = await callGoogle<{ name?: string; expireTime?: string }>(body.apiKey, '/auth_tokens', {
    body: {
      uses: 1,
      expireTime,
      newSessionExpireTime: new Date(now + NEW_SESSION_TTL_MS).toISOString(),
      // Translate: 공식 번역 문서대로 setup 전체를 토큰에 고정(브라우저가 바꿔도 서버가 무시).
      // Live: 공식 예제(gemini-live-ephemeral-tokens-websocket)대로 고정하지 않고, 브라우저가 첫 setup 메시지로 보냄.
      ...(body.lab === 'translate' ? { bidiGenerateContentSetup: setup } : {}),
    },
  });
  if (!r.ok || !r.data?.name) throw upstreamError(r, body.apiKey);
  return json({ lab: body.lab, token: r.data.name, expiresAt: r.data.expireTime ?? expireTime, setup });
});
