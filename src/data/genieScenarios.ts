/**
 * Genie 4 교육 시나리오 6종
 * - 프롬프트는 공식 프롬프트 가이드 예시처럼 영어로 장면·시점·분위기를 구체적으로 적었습니다(한국어 설명 병기).
 * - 🔴 실존 인물·브랜드·저작권 캐릭터를 넣지 않습니다(공식 정책상 차단).
 * - 🔴 생성된 세계는 역사·과학적 사실의 재현이 아닙니다. 수업에서 "상상 장면"임을 먼저 알려 주세요.
 */
export interface GenieScenario {
  id: string;
  title: string;
  subject: string;
  koDescription: string;
  prompt: string;
  /** E/Q 키에 묶을 세계 변화(텍스트 지시) */
  actions: Array<{ key: 'KeyE' | 'KeyQ'; label: string; prompt: string }>;
  observe: string[];
  caution: string;
}

export const GENIE_SCENARIOS: GenieScenario[] = [
  {
    id: 'hanok-village',
    title: '조선 후기 장터 골목 탐방(상상)',
    subject: '역사·문화',
    koDescription: '기와지붕과 초가가 섞인 장터 골목을 1인칭으로 걸어 봅니다.',
    prompt:
      'First-person walk through an imagined late-Joseon-era Korean market alley at morning, tiled and thatched roofs, wooden stalls with pottery and cloth, soft mist, warm sunlight, painterly realistic style, steady eye-level camera.',
    actions: [
      { key: 'KeyE', label: '비가 내리게', prompt: 'Light spring rain starts falling over the market alley, puddles forming on the dirt path' },
      { key: 'KeyQ', label: '해 질 녘으로', prompt: 'The sky slowly turns to golden sunset light over the rooftops' },
    ],
    observe: ['어떤 물건들이 거래되고 있나요?', '건물 재료(기와·초가)는 어떤 사람들의 집이었을까요?', 'AI 장면 중 역사적으로 의심스러운 부분은 무엇인가요?'],
    caution: '역사 고증 자료가 아닙니다. 관찰 후 실제 사료와 비교하는 활동에 쓰세요.',
  },
  {
    id: 'cell-voyage',
    title: '거대한 식물 세포 속 탐험',
    subject: '생명과학',
    koDescription: '세포 크기로 작아져 엽록체와 세포벽 사이를 떠다닙니다.',
    prompt:
      'First-person floating journey inside a giant translucent plant cell, glowing green chloroplasts drifting slowly, thick cell wall arches, cytoplasm with soft particles, scientific illustration style with cinematic lighting.',
    actions: [
      { key: 'KeyE', label: '빛을 비추면', prompt: 'Bright sunlight floods in through the cell wall and the chloroplasts glow brighter' },
      { key: 'KeyQ', label: '물이 부족하면', prompt: 'The cell slowly shrinks as water leaves, the membrane pulling away from the wall' },
    ],
    observe: ['엽록체는 어디에 많이 모여 있나요?', '세포벽과 세포막은 어떻게 달라 보이나요?', '실제 세포와 다른 과장된 부분은 무엇일까요?'],
    caution: '모양·크기 비율은 과학적으로 정확하지 않습니다. 교과서 그림과 비교해 보세요.',
  },
  {
    id: 'architecture-critique',
    title: '설계안 속 공공 도서관 걸어 보기',
    subject: '건축·공간 디자인',
    koDescription: '목재와 유리로 지은 가상의 공공 도서관 열람실을 걸으며 공간을 비평합니다.',
    prompt:
      'First-person walk into a modern public library reading hall with tall timber columns, large glass walls facing a park, long wooden tables, warm daylight, calm atmosphere, architectural visualization style.',
    actions: [
      { key: 'KeyE', label: '사람들로 붐비게', prompt: 'Many students quietly fill the tables and walkways of the reading hall' },
      { key: 'KeyQ', label: '밤 조명으로', prompt: 'Night falls and warm interior lights turn on across the reading hall' },
    ],
    observe: ['동선은 편안한가요?', '자연광은 어디로 들어오나요?', '휠체어 이용자에게 불편한 곳은 없나요?'],
    caution: '치수·구조는 정확하지 않습니다. 공간감·분위기 토론용으로만 사용하세요.',
  },
  {
    id: 'coastal-ecosystem',
    title: '갯벌 생태계 관찰',
    subject: '환경·지구과학',
    koDescription: '썰물 때 드러난 갯벌을 걸으며 생물과 지형을 관찰합니다.',
    prompt:
      'First-person walk across a wide tidal mudflat at low tide, small crabs and shells, shallow water channels reflecting the sky, distant fishing boats, overcast natural light, documentary realistic style.',
    actions: [
      { key: 'KeyE', label: '밀물이 들어오면', prompt: 'The tide slowly comes in, water spreading across the mudflat channels' },
      { key: 'KeyQ', label: '철새가 날아오면', prompt: 'A flock of migratory birds lands on the mudflat and starts feeding' },
    ],
    observe: ['갯골(물길)은 어떤 모양으로 나 있나요?', '밀물 때 생물들은 어떻게 움직일까요?', '사람의 활동이 갯벌에 주는 영향은?'],
    caution: '생물 종 구분은 정확하지 않을 수 있습니다.',
  },
  {
    id: 'retail-case',
    title: '가상 동네 상점 관찰(경영 사례)',
    subject: '경영·마케팅',
    koDescription: '이름 없는 가상 동네 문구점 내부를 둘러보며 진열·동선을 분석합니다.',
    prompt:
      'First-person walk inside a small unbranded neighborhood stationery shop, colorful notebooks and pens on wooden shelves, a cashier counter near the entrance, soft afternoon light, realistic style, no logos or brand names.',
    actions: [
      { key: 'KeyE', label: '손님이 많아지면', prompt: 'Several customers enter the shop and browse the shelves' },
      { key: 'KeyQ', label: '세일 진열로', prompt: 'Bright sale signs without any text appear and products are rearranged near the entrance' },
    ],
    observe: ['계산대 위치는 매출에 어떤 영향을 줄까요?', '눈높이 진열대에는 무엇이 있나요?', '동선을 바꾼다면 어떻게?'],
    caution: '간판·가격표 글자는 정확히 생성되지 않습니다. 실제 브랜드 이름을 넣지 마세요.',
  },
  {
    id: 'mars-base',
    title: '화성 연구 기지 주변 탐사(상상)',
    subject: '물리·천문, 진로',
    koDescription: '붉은 사막 위 가상 연구 기지 주변을 탐사하며 환경 조건을 토론합니다.',
    prompt:
      'First-person exploration around an imagined research base on a red desert planet, dusty orange ground, rocky hills, small white habitat modules, thin pale sky, realistic science fiction style.',
    actions: [
      { key: 'KeyE', label: '먼지 폭풍', prompt: 'A thick reddish dust storm rolls in across the plain toward the base' },
      { key: 'KeyQ', label: '해가 지면', prompt: 'The small distant sun sets and the sky turns a cold blue color' },
    ],
    observe: ['사람이 살기 위해 필요한 시설은 무엇일까요?', '먼지 폭풍은 기지에 어떤 문제를 일으킬까요?', '과학적으로 사실과 다른 장면은?'],
    caution: '과학적 사실이 아닌 상상 장면입니다.',
  },
];

/** 실존 인물·브랜드를 가리킬 수 있는 흔한 단어 간단 점검(완전하지 않음 — 최종 판단은 Google 정책) */
export function promptWarnings(prompt: string): string[] {
  const w: string[] = [];
  if (/\b(logo|brand|trademark)\b/i.test(prompt) && !/no logos|without any (text|logo)/i.test(prompt)) w.push('브랜드·로고를 요청하는 표현이 있습니다. Google 정책상 차단될 수 있습니다.');
  if (/[A-Z][a-z]+ [A-Z][a-z]+/.test(prompt.replace(/^First-person/, ''))) w.push('사람 이름처럼 보이는 표현이 있습니다. 실존 인물 재현은 차단될 수 있습니다.');
  if (prompt.length > 2000) w.push('프롬프트가 깁니다. 핵심 장면 위주로 줄이면 더 안정적입니다.');
  return w;
}
