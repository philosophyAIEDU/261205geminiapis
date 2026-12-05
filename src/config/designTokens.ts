/**
 * 디자인 토큰. 브랜드 원색(gold, genie 등)은 장식·테두리·아이콘용이고,
 * 글자에는 WCAG AA(4.5:1)를 통과하도록 진하게 조정한 *Ink 색을 씁니다.
 * tests/unit/contrast.test.ts 가 대비를 검사합니다.
 */
export const tokens = {
  // 중립 배경·글자 — 차분한 슬레이트 계열
  bg: '#F6F7F9',
  card: '#FFFFFF',
  ink: '#111C2E',
  muted: '#4A5466',
  line: '#E2E5EA',
  // 브랜드 골드 — 장식은 gold, 글자는 goldInk
  gold: '#B8924A',
  goldInk: '#7A5A1C',
  goldSoft: '#F7F1E4',
  genie: '#7C6FC0',
  genieInk: '#4E4190',
  genieSoft: '#F0EEF9',
  live: '#3F76AE',
  liveInk: '#24537F',
  liveSoft: '#EAF1F8',
  translate: '#2F9A8E',
  translateInk: '#17655C',
  translateSoft: '#E6F4F2',
  decision: '#B8924A',
  decisionInk: '#7A5A1C',
  decisionSoft: '#F7F1E4',
  danger: '#A8322D',
  dangerSoft: '#FBECEB',
  ok: '#2C6A3A',
  okSoft: '#E8F3EA',
  // 어두운 푸터·배너용
  night: '#0E1726',
  nightMuted: '#AAB4C3',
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
  ['card/night', tokens.card, tokens.night],
  ['nightMuted/night', tokens.nightMuted, tokens.night],
  ['gold/night', tokens.gold, tokens.night],
  ['muted/liveSoft', tokens.muted, tokens.liveSoft],
  ['ink/goldSoft', tokens.ink, tokens.goldSoft],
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
