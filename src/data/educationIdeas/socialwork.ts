import type { EducationIdea } from './schema';

/** 사회복지학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const SOCIALWORK_IDEAS: EducationIdea[] = [
  {
    "id": "socialwork-1",
    "major": "사회복지학",
    "lab": "genie",
    "title": "지역사회 공간 접근성 탐방",
    "summary": "가상 동네를 걸으며 노인·장애인 접근성 문제를 찾습니다.",
    "steps": [
      "동네 프롬프트를 만든다",
      "이동하며 장애물을 기록한다",
      "개선 제안서를 쓴다"
    ],
    "outcome": "환경 속의 인간 관점",
    "caution": "실제 지역 비하 금지",
    "preset": {}
  },
  {
    "id": "socialwork-2",
    "major": "사회복지학",
    "lab": "live",
    "title": "초기 상담 면접 연습",
    "summary": "AI가 내담자 역할을 맡아 초기 면접 질문 기술을 연습합니다.",
    "steps": [
      "추가 규칙에 내담자 설정(가상)을 적는다",
      "개방형 질문으로 면접한다",
      "자막으로 질문 기술을 복기한다"
    ],
    "outcome": "상담 면접 기술",
    "caution": "실제 사례 정보 금지",
    "preset": {
      "tutorPresetId": "oral-exam"
    }
  },
  {
    "id": "socialwork-3",
    "major": "사회복지학",
    "lab": "translate",
    "title": "이주민 가정 상담 통역 연습",
    "summary": "이주민 가정 상담 상황에서 통역을 통한 라포 형성을 연습합니다.",
    "steps": [
      "상담 통역 모드를 연다",
      "역할극을 진행한다",
      "통역 때 놓친 감정 표현을 정리한다"
    ],
    "outcome": "문화적 역량",
    "caution": "가상 상황으로만",
    "preset": {
      "translatePresetId": "counsel"
    }
  },
  {
    "id": "socialwork-4",
    "major": "사회복지학",
    "lab": "decision",
    "title": "욕구 조사 응답 분류",
    "summary": "가상 욕구 조사 주관식 응답을 영역별로 분류해 서비스 우선순위를 정합니다.",
    "steps": [
      "욕구 영역 선택지를 만든다",
      "가상 응답 CSV를 올린다",
      "분포로 우선순위를 토론한다"
    ],
    "outcome": "욕구 사정 능력",
    "caution": "개인정보 제거 후 사용",
    "preset": {
      "decisionTab": "csv"
    }
  }
];
