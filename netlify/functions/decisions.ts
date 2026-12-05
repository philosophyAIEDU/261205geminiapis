/**
 * POST /api/decisions — Decisions API 프록시 (요청 1건 = 입력 1개)
 * 출처: https://aistudio.google.com/docs/decisions-api
 * - 대량 처리는 브라우저가 행 단위로 나눠 보냅니다(이 함수는 1건만 처리, 60초 제한 준수).
 * - 자동 재시도 없음.
 */
import { z } from 'zod';
import { MODEL_IDS } from '../../src/config/models';
import { DecisionRequestBodySchema } from '../../src/types/decisionApi';
import { API_KEY_SCHEMA, HttpError, handler, json, readJson } from './_shared/http';
import { callGoogle, upstreamError } from './_shared/google';

const BodySchema = z.object({ apiKey: API_KEY_SCHEMA, request: DecisionRequestBodySchema });

export default handler('decisions', async (req) => {
  const parsed = BodySchema.safeParse(await readJson(req));
  if (!parsed.success) throw new HttpError(400, 'INVALID_REQUEST', '판단 요청 형식이 올바르지 않습니다.');
  const { apiKey, request } = parsed.data;
  // 모델은 서버에서 고정
  const started = Date.now();
  const r = await callGoogle<unknown>(apiKey, '/decisions', {
    body: { ...request, model: MODEL_IDS.decision },
    timeoutMs: 50_000,
  });
  if (!r.ok) throw upstreamError(r, apiKey);
  return json({ response: r.data, elapsedMs: Date.now() - started });
});
