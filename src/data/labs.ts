import type { LabId } from '../config/models';

export interface LabExplainer {
  /** 한 문장 정의 */
  oneLiner: string;
  /** 일상 비유 */
  analogy: string;
  /** 무엇을 넣으면 무엇이 나오나 */
  inputs: string[];
  outputs: string[];
  /** 할 수 있는 것 / 할 수 없는 것 */
  can: string[];
  cannot: string[];
  /** 이 사이트에서 실제로 일어나는 일 (순서) */
  howItWorks: string[];
  /** 꼭 알아야 할 용어 */
  terms: Array<{ term: string; meaning: string }>;
  /** 비용 감각 (공식 가격 기반 요약) */
  costSense: string;
  /** 이런 수업에 잘 맞아요 */
  bestFor: string[];
  /** 처음 해 볼 3단계 */
  firstSteps: string[];
}

export interface LabMeta {
  id: LabId;
  path: string;
  apiName: string;
  koName: string;
  summary: string;
  message: string;
  keyword: string;
  uses: string[];
  color: { text: string; bg: string; border: string; solid: string; marker: string };
  explainer: LabExplainer;
  /** 공식 출시일. 출처: aistudio.google.com/docs/changelog (2026-12-05 확인) */
  release: { date: string; label: string; note: string };
}

/** 출시일 출처(공식 변경 내역) */
export const RELEASE_SOURCE_URL = 'https://aistudio.google.com/docs/changelog';

export const LABS: Record<LabId, LabMeta> = {
  genie: {
    id: 'genie',
    release: { date: '2026-11-19', label: '2026년 11월 19일', note: 'Interactions API에서 정식 출시(GA)' },
    path: '/lab/genie',
    apiName: 'Genie 4',
    koName: 'AI 가상세계 실험실',
    summary: '상상 속 공간을 직접 탐색하며 배우는 새로운 교육 경험',
    message: '학생들이 교재 속 세상을 직접 걸어 다니며 탐색할 수 있다면 어떤 수업이 가능할까요?',
    keyword: '경험하는 AI',
    uses: ['역사 속 장소를 1인칭으로 걸어 보는 탐방 수업', '건축·공간 설계안을 미리 걸어 보는 크리틱', '가상 매장·도시를 관찰하고 토론하는 사례 수업'],
    color: { text: 'text-genie-ink', bg: 'bg-genie-soft', border: 'border-genie', solid: 'bg-genie-ink', marker: 'before:bg-genie' },
    explainer: {
      oneLiner: '글(또는 사진 한 장)로 설명한 장소를, 키보드로 걸어 다닐 수 있는 "움직이는 영상 세계"로 실시간 만들어 주는 AI입니다.',
      analogy:
        '"말로 주문하는 1인칭 게임 화면"이라고 생각하시면 쉽습니다. 미리 만들어 둔 3D 모형이 아니라, 학생이 W키를 누르는 순간마다 AI가 다음 장면을 그려 냅니다.',
      inputs: ['세계를 설명하는 글(프롬프트)', '시작 장면 사진 1장(선택, 가로 16:9)', '키보드 이동(W·A·S·D)과 시선(방향키)', '진행 중 "눈이 내리게 해 줘" 같은 글 지시'],
      outputs: ['실시간 영상(1280×720, 초당 24장)', '장면에 맞는 소리(스테레오)'],
      can: ['장소를 1인칭으로 걸어 다니며 둘러보기', '진행 중 날씨·사건 같은 환경 바꾸기', '참조 사진 분위기로 세계 시작하기'],
      cannot: [
        '한 번에 최대 120초까지만 탐색(45~90초가 가장 안정적)',
        '오래 뒤돌아보면 건물·물건 위치가 바뀔 수 있음(정확한 3D 모형이 아님)',
        '간판 글자·숫자·물건 개수는 정확하지 않음',
        '역사적 사실을 검증해 재현하지 않음',
        '마이크·카메라 입력, 실존 인물·브랜드 재현 불가',
      ],
      howItWorks: [
        '① 교수님이 버튼을 누르면 이 사이트 서버가 교수님 키로 Google에 "세계 세션"을 만들고, 그 세션에만 쓰는 1회용 토큰을 받습니다.',
        '② 브라우저가 그 토큰으로 Google에 직접 연결해 영상을 받습니다(키는 브라우저 밖으로 다시 나가지 않음).',
        '③ 세계를 설명하는 글을 보내면 5~9초 뒤 첫 장면이 나타납니다.',
        '④ 영상을 클릭한 뒤 W·A·S·D와 방향키로 이동합니다.',
        '⑤ "세션 종료"를 누르면 Google에 종료 신호를 보내 과금이 멈춥니다.',
      ],
      terms: [
        { term: '월드 모델(World model)', meaning: '세상이 어떻게 움직이는지 학습해, 다음 장면을 예측해 그려 내는 AI' },
        { term: '프롬프트', meaning: 'AI에게 주는 설명·지시 글' },
        { term: '세션', meaning: '연결해서 사용하는 한 번의 이용 시간(Genie는 최대 120초)' },
        { term: '유료 티어', meaning: 'Google 계정에 결제 수단을 연결한 상태. Genie 4는 유료 티어에서만 쓸 수 있습니다' },
      ],
      costSense: '공식 가격 기준 약 1초에 $0.10(1분에 약 $6). 60초 체험 한 번에 약 $6 정도이며, 무료 티어가 없습니다.',
      bestFor: ['장소·공간을 "체험"해야 이해가 깊어지는 수업', '관찰 → 질문 → 토론으로 이어지는 탐구 수업', '설계안을 미리 걸어 보며 비평하는 수업'],
      firstSteps: ['예시 모드에서 시나리오 카드를 읽어 보기', '유료 티어 키를 입력하고 60초 세션으로 시작하기', '영상 클릭 → W키로 앞으로 걸어 보기'],
    },
  },
  live: {
    id: 'live',
    release: { date: '2026-12-02', label: '2026년 12월 2일', note: 'Live API에서 출시' },
    path: '/lab/live',
    apiName: 'Gemini 4 Live',
    koName: '실시간 AI 교수·학습 실험실',
    summary: '학생과 대화하고 질문하며 학습을 돕는 AI 선생님',
    message: '정답을 대신 알려주는 AI가 아니라, 학생이 스스로 답을 발견하도록 돕는 AI 선생님을 만들어 보세요.',
    keyword: '함께 대화하고 배우는 AI',
    uses: ['소크라테스식 질문으로 개념을 스스로 깨닫게 돕는 튜터', '발표 리허설에 즉시 피드백하는 코치', '화면 공유한 코드 오류를 함께 읽는 조교'],
    color: { text: 'text-live-ink', bg: 'bg-live-soft', border: 'border-live', solid: 'bg-live-ink', marker: 'before:bg-live' },
    explainer: {
      oneLiner: '전화 통화하듯 말로 대화하는 AI입니다. 듣고, 생각하고, 바로 목소리로 답하며, 원하면 카메라나 화면도 함께 봅니다.',
      analogy:
        '"말이 통하는 조교와 영상통화"를 떠올리시면 됩니다. 학생이 말하는 도중에 끼어들어도 AI가 멈추고 다시 들으며, 교수님이 정한 역할(예: 답을 바로 주지 않는 튜터)대로 행동합니다.',
      inputs: ['마이크 음성', '텍스트(채팅)', '카메라 장면·화면 공유(초당 최대 1장 이미지)', '교수님이 정한 "역할 지시문"(시스템 프롬프트)'],
      outputs: ['AI 목소리 답변', '대화 자막(내 말·AI 말)'],
      can: ['실시간 음성 대화와 끼어들기', '역할·말투·난이도 지정', '카메라·화면을 보며 설명', '사고 수준 조절(빠른 답 ↔ 깊은 추론)', 'Proactive Video(화면 변화를 보고 AI가 먼저 말 걸기)'],
      cannot: [
        '틀린 내용을 말할 수 있음(사실 확인 필요)',
        '카메라·화면을 켜면 한 세션 최대 약 2분(공식 제한)',
        '음성만 써도 연결은 약 10분마다 끊어짐',
        '음성 복제는 이 사이트에서 사용하지 않음',
      ],
      howItWorks: [
        '① 교수님이 AI 선생님의 역할을 정합니다(프리셋 7종).',
        '② 시작을 누르면 이 사이트 서버가 1회용 "임시 토큰"을 발급받습니다. 이 토큰에는 교수님이 정한 설정이 잠겨 있어 바꿀 수 없습니다.',
        '③ 브라우저가 토큰으로 Google에 직접 연결하고, 마이크 소리를 0.1초 단위로 보냅니다.',
        '④ AI 목소리가 돌아오고, 자막이 오른쪽에 쌓입니다.',
        '⑤ 설정한 시간이 끝나거나 "대화 종료"를 누르면 연결과 마이크가 모두 꺼집니다.',
      ],
      terms: [
        { term: '시스템 프롬프트', meaning: 'AI에게 미리 주는 역할·규칙 안내문(학생에게는 보이지 않음)' },
        { term: '끼어들기(barge-in)', meaning: 'AI가 말하는 중에 사람이 말하면 AI가 멈추고 듣는 기능' },
        { term: '자막(transcription)', meaning: '오간 음성을 글자로 받아 적은 것' },
        { term: '임시 토큰', meaning: '짧은 시간·1회만 쓸 수 있는 출입증. 진짜 키 대신 브라우저에 줍니다' },
        { term: '사고 수준', meaning: '답하기 전 얼마나 깊이 생각할지. 높을수록 느리지만 신중합니다' },
      ],
      costSense: '무료 티어로 체험할 수 있습니다. 유료 티어는 공식 가격 기준 음성 입력 약 $0.005/분, AI 음성 출력 약 $0.018/분입니다.',
      bestFor: ['질문 중심(소크라테스식) 개별 지도', '발표·회화 연습', '실습 중 즉석 도움이 필요한 수업'],
      firstSteps: ['"소크라테스식 AI 튜터" 프리셋 고르기', '최종 프롬프트 미리보기 확인', '대화 시작 → 마이크 허용 → "광합성이 뭐예요?"라고 말해 보기'],
    },
  },
  translate: {
    id: 'translate',
    release: { date: '2026-12-02', label: '2026년 12월 2일', note: 'Live API에서 출시' },
    path: '/lab/translate',
    apiName: 'Gemini 4 Live Translate',
    koName: '실시간 통역 실험실',
    summary: '언어의 장벽을 넘어 함께 배우는 글로벌 대학 수업',
    message: '서로 다른 언어를 사용하는 학생들도 같은 교실에서 함께 배울 수 있습니다.',
    keyword: '언어를 연결하는 AI',
    uses: ['유학생을 위한 실시간 강의 통역', '해외 초청 특강을 한국어로 듣기', '원문·번역 자막을 비교하는 외국어 수업'],
    color: { text: 'text-translate-ink', bg: 'bg-translate-soft', border: 'border-translate', solid: 'bg-translate-ink', marker: 'before:bg-translate' },
    explainer: {
      oneLiner: '말하는 즉시 다른 언어 음성으로 바꿔 들려주는 "AI 동시통역사"입니다. 원문과 번역문 자막도 함께 보여 줍니다.',
      analogy:
        '국제회의장의 동시통역 부스를 떠올려 보세요. 교수님이 말하는 동안 통역사가 귀에 대고 바로 옮겨 주듯, 문장이 끝나기를 기다리지 않고 흐르듯이 번역합니다.',
      inputs: ['마이크 음성만(글자 입력 불가)', '목표 언어 1개', '용어집·존댓말 같은 번역 안내(선택)'],
      outputs: ['번역된 음성', '원문 자막과 번역 자막(감지된 언어 코드 포함)'],
      can: ['70개 이상 언어로 실시간 번역', '원본 언어 자동 감지', '전문 용어 번역 방식 지정(용어집)', '큰 글자 자막으로 강의실 화면에 띄우기'],
      cannot: [
        '한 세션은 한 방향(목표 언어 1개)만 — 반대 방향은 "방향 전환"으로 새로 시작',
        '숫자·고유명사·전문용어 오역 가능',
        '사투리·비슷한 언어(스페인어/포르투갈어) 감지가 흔들릴 수 있음',
        '글자 입력이나 대화(질문 답변) 기능 없음',
      ],
      howItWorks: [
        '① 목표 언어(예: 영어)를 고릅니다.',
        '② 이 사이트 서버가 그 번역 설정이 잠긴 1회용 임시 토큰을 받습니다.',
        '③ 브라우저가 Google에 직접 연결해 마이크 소리를 보냅니다.',
        '④ 번역 음성이 재생되고, 원문·번역 자막이 나란히 표시됩니다.',
        '⑤ 반대 방향이 필요하면 "방향 전환"을 누르면 세션이 다시 시작됩니다.',
      ],
      terms: [
        { term: '목표 언어', meaning: '번역해서 들려줄 언어' },
        { term: '언어 코드(BCP-47)', meaning: '언어를 나타내는 국제 표준 약어. 한국어 ko, 영어 en, 간체 중국어 zh-Hans' },
        { term: '목표 언어 반복(echo)', meaning: '이미 목표 언어로 말하면 그대로 따라 말할지(켜기) 조용히 있을지(끄기)' },
        { term: '프리셋 음성', meaning: '미리 준비된 AI 목소리. 이 사이트는 화자 목소리 복제 대신 항상 프리셋 음성을 씁니다' },
      ],
      costSense: '무료 티어로 체험할 수 있습니다. 유료 티어는 공식 가격 기준 약 $0.037/분(50분 강의 약 $1.8)입니다.',
      bestFor: ['유학생이 함께 듣는 강의', '해외 연사 특강', '외국어 학습에서 원문·번역 비교'],
      firstSteps: ['"외국인 유학생 강의 통역" 프리셋 고르기', '목표 언어 선택(예: 베트남어)', '통역 시작 → 한국어로 한두 문장 말해 보기'],
    },
  },
  decision: {
    id: 'decision',
    release: { date: '2026-11-11', label: '2026년 11월 11일', note: 'Decisions API와 함께 출시' },
    path: '/lab/decision',
    apiName: 'Gemini Decision 1',
    koName: 'AI 판단·평가 실험실',
    summary: '교수님의 기준에 따라 자료를 분류하고 평가를 보조하는 AI',
    message: '교수님의 판단 기준을 AI에게 전달하고, 반복적인 분류와 평가 업무를 효율화해 보세요.',
    keyword: '분류하고 판단하는 AI',
    uses: ['루브릭 기준으로 과제를 1차 점검(최종 판단은 교수님)', '설문 주관식 응답을 유형별로 분류', '학생 질문을 주제별로 자동 분류'],
    color: { text: 'text-decision-ink', bg: 'bg-decision-soft', border: 'border-decision', solid: 'bg-decision-ink', marker: 'before:bg-decision' },
    explainer: {
      oneLiner: '글을 쓰지 않고 "예/아니요", "보기 중 하나", "몇 점"으로만 답하는 판단 전용 AI입니다. 답마다 얼마나 확신하는지(확률)를 함께 줍니다.',
      analogy:
        '"채점 기준표를 받은 꼼꼼한 조교"와 비슷합니다. 다만 이유를 설명하는 글은 쓰지 않고, 기준표의 칸에 체크하고 "이 칸일 확률 87%"처럼 숫자로만 답합니다.',
      inputs: ['판단할 자료 1개(글·이미지·PDF·음성·영상)', '질문 목록(최대 1,000개): 예/아니요 · 선택 · 점수'],
      outputs: ['질문마다 답(예 확률, 선택한 보기, 점수)', '보기·수준별 확률 분포와 신뢰도', '사용한 토큰 수'],
      can: ['루브릭 수준별 확률 제시', '여러 기준을 한 번에 동시 점검', '이미지·PDF·음성·영상도 판단', '설문 응답을 한 줄씩 대량 분류'],
      cannot: [
        '평가 이유·피드백 문장을 쓰지 않음(텍스트 생성 안 함)',
        '높은 신뢰도도 틀릴 수 있음',
        '여러 학생 글을 한 입력에 넣으면 각각 따로 평가하지 않음(한 줄 = 한 요청)',
        '최종 성적을 정하지 않음 — 교수님이 결정합니다',
      ],
      howItWorks: [
        '① 교수님이 판단 기준(질문)을 만듭니다. 예: "주제 이해도 0~4점".',
        '② 판단할 자료(예: 가상의 학생 과제)를 넣습니다.',
        '③ 이 사이트 서버(또는 선택 시 브라우저)가 Google Decisions API에 자료와 질문을 함께 보냅니다.',
        '④ 질문마다 답과 확률이 돌아오면 막대그래프로 보여 줍니다.',
        '⑤ 신뢰도가 기준보다 낮으면 "교수님 검토 필요"로 표시합니다.',
      ],
      terms: [
        { term: 'noul', meaning: '예/아니요 질문의 공식 이름(오타 아님). "예"일 확률을 0.01~0.99로 답합니다' },
        { term: 'choice', meaning: '여러 보기 중 하나를 고르는 질문(보기 2~255개)' },
        { term: 'score', meaning: '낮은 수준부터 높은 수준까지 순서가 있는 루브릭 점수 질문' },
        { term: '신뢰도(confidence)', meaning: '가장 그럴듯한 답이 맞을 확률 추정치. 정답 보장이 아닙니다' },
        { term: '기댓값', meaning: '확률로 가중 평균한 점수. 수준 사이 값(예: 2.4)이 나올 수 있습니다' },
      ],
      costSense: '무료 티어로 체험할 수 있습니다(분당 200회). 유료 티어는 입력 100만 토큰당 $0.10이며, 출력 비용은 없습니다. 과제 1건+루브릭을 약 2,000토큰으로 잡으면 약 $0.0002(1원 미만)입니다.',
      bestFor: ['명확한 루브릭이 있는 과제의 1차 점검', '대량 설문 응답 분류', '학생 문의 자동 분류'],
      firstSteps: ['"학생 과제 평가 보조" 탭에서 샘플 과제 고르기', '루브릭 수준 설명 읽어 보기(필요하면 수정)', '판단 실행 → 확률 막대와 "검토 필요" 표시 확인'],
    },
  },
};

export const LAB_LIST = (['genie', 'live', 'translate', 'decision'] as LabId[]).map((id) => LABS[id]);
