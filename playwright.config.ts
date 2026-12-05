import { defineConfig, devices } from '@playwright/test';

/**
 * E2E — 빌드 결과물(vite preview)에 대해 실행합니다.
 * 🔴 실제 Google API 를 호출하지 않습니다. /api/* 와 Google WebSocket 은 모두 테스트 안에서 가로채 모의 응답을 줍니다.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'off',
    launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] },
  },
  webServer: { command: 'npm run build && npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 120_000 },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } }, testMatch: /routes|a11y/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /routes|a11y/ },
  ],
});
