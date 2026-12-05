import type { Config } from 'tailwindcss';
import { tokens } from './src/config/designTokens';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: tokens.bg,
        card: tokens.card,
        ink: tokens.ink,
        muted: tokens.muted,
        line: tokens.line,
        gold: { DEFAULT: tokens.gold, ink: tokens.goldInk, soft: tokens.goldSoft },
        genie: { DEFAULT: tokens.genie, ink: tokens.genieInk, soft: tokens.genieSoft },
        live: { DEFAULT: tokens.live, ink: tokens.liveInk, soft: tokens.liveSoft },
        translate: { DEFAULT: tokens.translate, ink: tokens.translateInk, soft: tokens.translateSoft },
        decision: { DEFAULT: tokens.decision, ink: tokens.decisionInk, soft: tokens.decisionSoft },
        danger: { DEFAULT: tokens.danger, soft: tokens.dangerSoft },
        ok: { DEFAULT: tokens.ok, soft: tokens.okSoft },
      },
      fontFamily: {
        sans: ['Pretendard', '"Pretendard Variable"', '"Noto Sans KR"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '16px' },
      boxShadow: {
        soft: '0 1px 2px rgba(37,50,71,0.04), 0 8px 24px rgba(37,50,71,0.06)',
        lift: '0 2px 4px rgba(37,50,71,0.06), 0 16px 40px rgba(37,50,71,0.10)',
      },
      fontSize: { base: ['1.0625rem', { lineHeight: '1.7' }] },
    },
  },
  plugins: [],
} satisfies Config;
