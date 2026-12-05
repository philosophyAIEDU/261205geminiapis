/**
 * Live Translate 수업 활용 모드 5종 + 번역 안내문(시스템 지시문) 조립
 * 공식: 시스템 지시문은 용어집·전문용어·격식(register) 안내용이며 세션 시작 시에만 설정 가능
 * 출처: https://aistudio.google.com/docs/live-api/live-translate#system-instructions
 */
export type Formality = 'none' | 'formal' | 'neutral' | 'casual';

export interface TranslatePreset {
  id: string;
  name: string;
  summary: string;
  /** 언어 A(보통 교수님 언어) → 언어 B */
  langA: string;
  langB: string;
  /** 처음 번역 방향: A로 번역(B 화자가 말함) 또는 B로 번역 */
  initialTarget: 'A' | 'B';
  formality: Formality;
  audience: string;
  classroom: boolean;
  echo: boolean;
  tip: string;
}

export const TRANSLATE_PRESETS: TranslatePreset[] = [
  {
    id: 'intl-lecture',
    name: '외국인 유학생 강의 통역',
    summary: '교수님의 한국어 강의를 유학생의 언어로 실시간 통역합니다.',
    langA: 'ko',
    langB: 'vi',
    initialTarget: 'B',
    formality: 'formal',
    audience: '대학 강의를 듣는 유학생',
    classroom: false,
    echo: false,
    tip: '전공 용어는 용어집에 미리 넣어 두면 번역이 더 일관됩니다.',
  },
  {
    id: 'guest-talk',
    name: '해외 초청 특강 듣기',
    summary: '외국인 연사의 강연을 한국어로 들으며 자막을 함께 봅니다.',
    langA: 'ko',
    langB: 'en',
    initialTarget: 'A',
    formality: 'formal',
    audience: '한국 대학생 청중',
    classroom: true,
    echo: false,
    tip: '연사 마이크 가까이에 기기를 두세요. 원본 언어는 자동 감지됩니다.',
  },
  {
    id: 'compare',
    name: '외국어 수업 원문·번역 비교',
    summary: '학생이 말한 문장과 번역 결과를 나란히 보며 표현을 비교합니다.',
    langA: 'ko',
    langB: 'en',
    initialTarget: 'B',
    formality: 'neutral',
    audience: '외국어를 배우는 대학생',
    classroom: false,
    echo: true,
    tip: '"목표 언어 반복"을 켜면 학생이 목표 언어로 말해도 그대로 따라 말해 줍니다.',
  },
  {
    id: 'counsel',
    name: '유학생 상담·면담 통역',
    summary: '두 사람이 번갈아 말할 때 "방향 전환"으로 통역 방향을 바꿉니다.',
    langA: 'ko',
    langB: 'zh-Hans',
    initialTarget: 'B',
    formality: 'formal',
    audience: '교수와 유학생의 1:1 면담',
    classroom: false,
    echo: false,
    tip: '한 세션은 한 방향만 번역합니다. 상대가 말할 차례면 "방향 전환"을 눌러 주세요(새 세션 시작).',
  },
  {
    id: 'captions',
    name: '강의실 큰 자막 띄우기',
    summary: '번역 자막을 프로젝터용 큰 글씨로 띄웁니다.',
    langA: 'ko',
    langB: 'en',
    initialTarget: 'B',
    formality: 'formal',
    audience: '강의실의 다국적 학생들',
    classroom: true,
    echo: false,
    tip: '화면 전체 보기 버튼으로 자막만 크게 띄울 수 있습니다.',
  },
];

export const FORMALITY_LABEL: Record<Formality, string> = {
  none: '지정 안 함',
  formal: '격식체(존댓말·공식 석상)',
  neutral: '보통(설명체)',
  casual: '편한 말투(친구 사이)',
};

export interface GlossaryEntry {
  source: string;
  target: string;
}

/** "원어 = 번역어" 줄 목록 → 항목 (빈 줄·형식 오류 무시) */
export function parseGlossary(text: string): GlossaryEntry[] {
  return text
    .split('\n')
    .map((l) => l.split(/\s*(?:=|→|->)\s*/))
    .filter((p) => p.length === 2 && p[0].trim() && p[1].trim())
    .map(([source, target]) => ({ source: source.trim(), target: target.trim() }))
    .slice(0, 100);
}

/** 번역 안내문 — 번역 외 작업 지시는 넣지 않음 */
export function buildTranslateInstruction(o: { formality: Formality; audience: string; glossary: GlossaryEntry[]; keepUntranslated: string }): string {
  const lines: string[] = [];
  if (o.audience.trim()) lines.push(`Audience: ${o.audience.trim()}.`);
  if (o.formality === 'formal') lines.push('Use a formal, polite register appropriate for a university lecture.');
  if (o.formality === 'neutral') lines.push('Use a neutral, clear explanatory register.');
  if (o.formality === 'casual') lines.push('Use a casual, friendly register.');
  for (const g of o.glossary) lines.push(`Always translate "${g.source}" as "${g.target}".`);
  const keep = o.keepUntranslated
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);
  if (keep.length) lines.push(`Keep these names untranslated: ${keep.map((k) => `"${k}"`).join(', ')}.`);
  return lines.join('\n').slice(0, 4000);
}
