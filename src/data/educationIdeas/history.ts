import type { EducationIdea } from './schema';

/** 역사학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const HISTORY_IDEAS: EducationIdea[] = [
  {
    "id": "history-1",
    "major": "역사학",
    "lab": "genie",
    "title": "상상 속 옛 장터 탐방과 고증 토론",
    "summary": "AI가 만든 옛 장터를 걸어 본 뒤 실제 사료와 다른 점을 찾아 고증 토론을 합니다.",
    "steps": [
      "조선 후기 장터 시나리오로 탐방한다",
      "장면 속 의심스러운 요소를 기록한다",
      "사료와 비교해 근거를 제시한다"
    ],
    "outcome": "사료 비판 능력",
    "caution": "AI 장면은 역사 재현이 아님",
    "preset": {
      "genieScenarioId": "hanok-village"
    }
  },
  {
    "id": "history-2",
    "major": "역사학",
    "lab": "live",
    "title": "역사 사건 인과 질문 튜터",
    "summary": "사건의 원인을 바로 알려 주지 않고 단서를 묻는 튜터와 인과관계를 추론합니다.",
    "steps": [
      "사건과 범위를 지시문에 넣는다",
      "학생이 원인 가설을 말한다",
      "AI 질문으로 근거를 보강한다"
    ],
    "outcome": "다원적 인과 설명",
    "caution": "사실 오류 가능성 확인",
    "preset": {
      "tutorPresetId": "socratic"
    }
  },
  {
    "id": "history-3",
    "major": "역사학",
    "lab": "translate",
    "title": "해외 연구자 특강 실시간 듣기",
    "summary": "외국 연구자의 온라인 특강을 한국어 통역 자막으로 함께 듣습니다.",
    "steps": [
      "특강 모드를 선택한다",
      "전문 용어를 용어집에 넣는다",
      "특강 후 핵심 주장을 요약한다"
    ],
    "outcome": "해외 연구 동향 이해",
    "caution": "연사 동의 후 사용",
    "preset": {
      "translatePresetId": "guest-talk"
    }
  },
  {
    "id": "history-4",
    "major": "역사학",
    "lab": "decision",
    "title": "사료 유형 자동 분류",
    "summary": "디지털화한 사료 설명문을 공문서·사문서·기록물 등 유형으로 분류합니다.",
    "steps": [
      "사료 유형 선택지를 만든다",
      "CSV로 사료 설명을 올린다",
      "검토 필요 행만 직접 확인한다"
    ],
    "outcome": "자료 정리 효율화",
    "caution": "분류는 참고용",
    "preset": {
      "decisionTab": "csv"
    }
  }
];
