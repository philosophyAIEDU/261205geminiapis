import { expect, test } from '@playwright/test';
import { ROUTES, collectErrors } from './helpers';

for (const [path, title] of ROUTES) {
  test(`${path} 렌더링`, async ({ page }) => {
    const errs = collectErrors(page);
    await page.goto(path);
    await expect(page.locator('h1').first()).toHaveText(title);
    // 가로 스크롤(넘침) 없음
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errs).toEqual([]);
  });
}

test('없는 주소는 404 페이지', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByText(/찾을 수 없/).first()).toBeVisible();
});

test('푸터 브랜드 정보', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: /philosophyaiedu\.com/ })).toHaveAttribute('href', 'https://philosophyaiedu.com/');
  await expect(footer.getByRole('link', { name: /교육 문의/ })).toHaveAttribute('href', 'https://philosophyaiedu.com/education-inquiry');
  await expect(footer.getByText('dearname27@naver.com')).toBeVisible();
  await expect(footer.getByText('AI로 성장하고, 그 성장을 나눈다.')).toBeVisible();
});
