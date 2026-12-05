import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ROUTES } from './helpers';

// @axe-core/playwright 의 Page 타입이 설치된 Playwright 버전보다 오래되어 타입만 맞춤(런타임 호환)
type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

for (const [path] of ROUTES) {
  test(`${path} 접근성(axe, WCAG 2.1 AA)`, async ({ page }) => {
    await page.goto(path);
    await page.locator('h1').first().waitFor();
    const r = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const v = r.violations.map((x) => `${x.id} (${x.impact}): ${x.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);
    expect(v).toEqual([]);
  });
}
