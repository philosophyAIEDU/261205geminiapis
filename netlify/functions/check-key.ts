/**
 * POST /api/check-key — 키 연결·모델별 접근 확인
 * 과금 없는 모델 정보 조회(GET /v1beta/models/{model})만 사용합니다.
 * 🔴 모델 정보를 조회할 수 있어도 결제(유료 티어) 여부는 알 수 없습니다(예: Genie 4).
 */
import { z } from 'zod';
import { LAB_IDS, MODEL_IDS } from '../../src/config/models';
import { API_KEY_SCHEMA, HttpError, handler, json, readJson } from './_shared/http';
import { callGoogle } from './_shared/google';

const BodySchema = z.object({ apiKey: API_KEY_SCHEMA });

export default handler('check-key', async (req) => {
  const parsed = BodySchema.safeParse(await readJson(req));
  if (!parsed.success) throw new HttpError(400, 'INVALID_KEY_FORMAT', 'API 키 형식이 올바르지 않습니다.');
  const { apiKey } = parsed.data;

  const results = await Promise.all(
    LAB_IDS.map(async (lab) => {
      const r = await callGoogle<{ name?: string }>(apiKey, `/models/${MODEL_IDS[lab]}`, {
        method: 'GET',
        timeoutMs: 15_000,
      });
      return {
        lab,
        httpStatus: r.status,
        googleStatus: r.googleStatus ?? null,
        googleReason: r.googleReason ?? null,
      };
    }),
  );
  return json({ results });
});
