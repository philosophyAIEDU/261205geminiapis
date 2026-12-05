/**
 * 실험실 흐름 — 🔴 모든 응답은 모의(mock)입니다. 실제 Google API 검증이 아닙니다.
 */
import { expect, test } from '@playwright/test';
import { FAKE_KEY, collectErrors, enterKey, keyLeaks } from './helpers';

test('키 없으면 예시 모드 배지, 예시 결과는 예시로 표시', async ({ page }) => {
  await page.goto('/lab/decision');
  await expect(page.getByText('지금은 예시 모드입니다')).toBeVisible();
  await page.getByRole('button', { name: '예시 결과 보기' }).click();
  await expect(page.locator('[data-testid=decision-result][data-example=true]')).toBeVisible();
});

test('Decision: 실제 모드(모의 응답) — 키는 본문으로만, 저장소·URL에 없음', async ({ page }) => {
  const errs = collectErrors(page);
  await page.goto('/lab/decision');
  let sentKey = '';
  let url = '';
  await page.route('**/api/decisions', async (r) => {
    url = r.request().url();
    const body = JSON.parse(r.request().postData() ?? '{}');
    sentKey = body.apiKey;
    const answers: Record<string, unknown> = {};
    for (const [k, q] of Object.entries<{ type: string; criteria: unknown }>(body.request.questions)) {
      if (q.type === 'noul') answers[k] = { type: 'noul', noul: 0.8, confidence: 0.8 };
      else if (q.type === 'score') {
        const c = q.criteria as string[];
        answers[k] = { type: 'score', score: 2, probabilities: Object.fromEntries(c.map((_, i) => [String(i), 1 / c.length])), legend: Object.fromEntries(c.map((x, i) => [String(i), x])), confidence: 0.5 };
      } else {
        const ids = Object.keys(q.criteria as object).sort();
        answers[k] = { type: 'choice', choice: ids[0], probabilities: Object.fromEntries(ids.map((id) => [id, 1 / ids.length])), confidence: 0.5 };
      }
    }
    await r.fulfill({ json: { response: { answers, usage: { total_input_tokens: 500, total_output_tokens: 0 } }, elapsedMs: 100 } });
  });
  await enterKey(page);
  await page.getByRole('button', { name: '판단 실행' }).click();
  await page.getByRole('dialog').getByRole('button', { name: '실행하기' }).click();
  await expect(page.locator('[data-testid=decision-result][data-example=false]')).toBeVisible();
  expect(sentKey).toBe(FAKE_KEY);
  expect(url).not.toContain(FAKE_KEY);
  expect(await keyLeaks(page)).toBe('');
  expect(errs).toEqual([]);
});

test('Live: 임시 토큰으로 WebSocket 연결(모의), 키는 WS 주소에 없음', async ({ page, context }) => {
  await context.grantPermissions(['microphone', 'camera']);
  let wsUrl = '';
  let setupModel = '';
  let audio = 0;
  await page.route('**/api/token', (r) =>
    r.fulfill({ json: { lab: 'live', token: 'auth_tokens/FAKE123', expiresAt: new Date(Date.now() + 6e5).toISOString(), setup: { model: 'models/x', generationConfig: {} } } }),
  );
  await page.routeWebSocket(/generativelanguage\.googleapis\.com/, (ws) => {
    wsUrl = ws.url();
    ws.onMessage((m) => {
      const d = JSON.parse(String(m));
      if (d.setup) {
        setupModel = d.setup.model;
        ws.send(JSON.stringify({ setupComplete: {} }));
      }
      if (d.realtimeInput?.audio && ++audio === 3) ws.send(JSON.stringify({ serverContent: { outputTranscription: { text: '[모의 응답] 무엇이 궁금한가요?', finished: true }, turnComplete: true } }));
    });
  });
  await page.goto('/lab/live');
  await enterKey(page);
  await page.getByRole('button', { name: /대화 시작/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: '실행하기' }).click();
  await expect(page.getByText('[모의 응답] 무엇이 궁금한가요?')).toBeVisible({ timeout: 10_000 });
  expect(wsUrl).toContain('access_token=auth_tokens');
  expect(wsUrl).not.toContain(FAKE_KEY);
  expect(setupModel).toBe('models/x');
  await page.getByRole('button', { name: '세션 종료' }).click();
  await expect(page.getByText('세션 종료됨')).toBeVisible();
  expect(await keyLeaks(page)).toBe('');
});

test('Genie: 예시 모드는 영상을 흉내 내지 않고 안내 그림만', async ({ page }) => {
  await page.goto('/lab/genie');
  await expect(page.getByTestId('genie-placeholder')).toBeVisible();
  await expect(page.locator('video[src], canvas[data-live=true]')).toHaveCount(0);
});

test('활용 사례 → 실험실 프리셋은 Router state 로 전달(URL 쿼리 없음)', async ({ page }) => {
  await page.goto('/ideas');
  await page.getByLabel('전공').selectOption('철학·윤리');
  await page.locator('article', { hasText: '반론을 던지는 토론 상대' }).getByRole('link', { name: /실험실에서 열기/ }).click();
  await expect(page).toHaveURL(/\/lab\/live$/);
  await expect(page.locator('[aria-pressed=true]', { hasText: '토론 상대' })).toBeVisible();
});

test('수업안 빌더: 5단계 → 미리보기, 동의 없이는 저장 안 함', async ({ page }) => {
  await page.goto('/lesson-builder');
  await page.getByRole('button', { name: /^다음/ }).click();
  await expect(page.getByRole('alert')).toHaveText(/과목명/);
  await page.getByLabel('과목명 (필수)').fill('철학의 이해');
  await page.getByRole('button', { name: /^다음/ }).click();
  await page.getByLabel('학습 목표 1').fill('논증의 구조를 설명할 수 있다');
  await page.getByRole('button', { name: /^다음/ }).click();
  await page.getByRole('checkbox', { name: /Gemini Decision 1/ }).check();
  await page.getByRole('button', { name: /^다음/ }).click();
  await page.getByRole('button', { name: /^다음/ }).click();
  await expect(page.locator('article.lesson-print h3')).toContainText('철학의 이해');
  await expect(page.getByRole('button', { name: '저장하기' })).toBeDisabled();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});
