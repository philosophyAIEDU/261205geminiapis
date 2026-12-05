/**
 * 디자인 토큰. 브랜드 원색(gold, genie 등)은 장식·테두리·아이콘용이고,
 * 글자에는 WCAG AA(4.5:1)를 통과하도록 진하게 조정한 *Ink 색을 씁니다.
 * tests/unit/contrast.test.ts 가 대비를 검사합니다.
 */
export const tokens = {
  bg: '#F8F7F3',
  card: '#FFFFFF',
  ink: '#253247',
  muted: '#535E70',
  line: '#E4E1D8',
  gold: '#C5A059',
  goldInk: '#7A5A1C',
  goldSoft: '#F6EEDC',
  genie: '#8B7EC8',
  genieInk: '#54468F',
  genieSoft: '#EEEBF8',
  live: '#4A7FB5',
  liveInk: '#2B5A88',
  liveSoft: '#E6EFF8',
  translate: '#3BA99C',
  translateInk: '#1D6B62',
  translateSoft: '#E2F4F1',
  decision: '#C5A059',
  decisionInk: '#7A5A1C',
  decisionSoft: '#F6EEDC',
  danger: '#A8322D',
  dangerSoft: '#FBEAE9',
  ok: '#2E6B3A',
  okSoft: '#E6F2E8',
} as const;

/** 글자색 · 배경색 쌍 (대비 테스트 대상) */
export const TEXT_PAIRS: Array<[string, string, string]> = [
  ['ink/bg', tokens.ink, tokens.bg],
  ['ink/card', tokens.ink, tokens.card],
  ['muted/bg', tokens.muted, tokens.bg],
  ['muted/card', tokens.muted, tokens.card],
  ['goldInk/card', tokens.goldInk, tokens.card],
  ['goldInk/goldSoft', tokens.goldInk, tokens.goldSoft],
  ['genieInk/card', tokens.genieInk, tokens.card],
  ['genieInk/genieSoft', tokens.genieInk, tokens.genieSoft],
  ['liveInk/card', tokens.liveInk, tokens.card],
  ['liveInk/liveSoft', tokens.liveInk, tokens.liveSoft],
  ['translateInk/card', tokens.translateInk, tokens.card],
  ['translateInk/translateSoft', tokens.translateInk, tokens.translateSoft],
  ['danger/dangerSoft', tokens.danger, tokens.dangerSoft],
  ['ok/okSoft', tokens.ok, tokens.okSoft],
  ['card/ink', tokens.card, tokens.ink],
  ['card/liveInk', tokens.card, tokens.liveInk],
  ['card/genieInk', tokens.card, tokens.genieInk],
  ['card/translateInk', tokens.card, tokens.translateInk],
  ['card/goldInk', tokens.card, tokens.goldInk],
];

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
