import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', '.netlify', 'playwright-report', 'test-results', 'src/worklets/**'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2022, globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // 키·입력 유출 방지: console 사용 금지 (허용 위치는 개별 주석으로만)
      'no-console': 'error',
    },
  },
  {
    // 🔴 Netlify Function: 요청 본문·헤더를 출력하지 않도록 console 전면 금지(logSafe 1곳만 예외 주석)
    files: ['netlify/functions/**/*.ts'],
    rules: { 'no-console': 'error' },
  },
  {
    // 🔴 예시 데이터(mocks)는 실제 서비스 코드에서 import 금지
    files: ['src/services/**/*.ts', 'netlify/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['**/mocks/**', '**/mocks'], message: '예시 데이터는 서비스 코드에서 사용할 수 없습니다.' }] }],
    },
  },
  {
    files: ['tests/**/*.{ts,tsx}', 'scripts/**/*', '*.config.ts'],
    rules: { 'no-console': 'off' },
  },
);
