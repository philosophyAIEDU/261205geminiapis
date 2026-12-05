import type { Page } from '@playwright/test';

/** 가짜 키 — 실제 키 형식(AIza…)이 아님. 저장소·URL 노출 검사에 사용 */
export const FAKE_KEY = 'TESTKEY_abcdefghijklmnopqrstuvwxyz';

export const ROUTES: Array<[string, RegExp]> = [
  ['/', /필로소피|AI/],
  ['/lab/genie', /가상세계/],
  ['/lab/live', /실시간 AI 교수/],
  ['/lab/translate', /Translate|통역/],
  ['/lab/decision', /판단·평가/],
  ['/ideas', /전공별 활용 사례/],
  ['/lesson-builder', /수업안 빌더/],
  ['/compare', /비교/],
  ['/guide', /이용 가이드/],
  ['/learn', /API 쉽게 배우기/],
  ['/settings', /설정/],
];

export async function enterKey(page: Page) {
  await page.route('**/api/check-key', (r) => r.fulfill({ json: { results: ['genie', 'live', 'translate', 'decision'].map((lab) => ({ lab, httpStatus: 200, googleStatus: null, googleReason: null })) } }));
  await page.getByLabel('API 키 붙여넣기').fill(FAKE_KEY);
  await page.getByRole('button', { name: '키 사용하기' }).click();
}

/** 키가 브라우저 저장소·쿠키·URL 어디에도 없는지 */
export async function keyLeaks(page: Page): Promise<string> {
  return page.evaluate((k) => {
    const dump = JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie + location.href;
    return dump.includes(k) ? dump : '';
  }, FAKE_KEY);
}

export function collectErrors(page: Page): string[] {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  // 샌드박스에서 막히는 외부 글꼴(CDN) 요청 오류는 무시
  page.on('console', (m) => m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text()) && errs.push(m.text()));
  return errs;
}
