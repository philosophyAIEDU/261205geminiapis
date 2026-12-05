import type { EducationIdea } from './schema';

/** 심리학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const PSYCHOLOGY_IDEAS: EducationIdea[] = [
  {
    "id": "psychology-1",
    "major": "심리학",
    "lab": "genie",
    "title": "지각 착시 공간 체험",
    "summary": "AI 세계에서 뒤돌아볼 때 장면이 바뀌는 현상을 관찰하며 기억과 지각을 토론합니다.",
    "steps": [
      "단순한 방 프롬프트로 시작한다",
      "한 바퀴 돌며 변화를 기록한다",
      "변화맹·기억 재구성과 연결한다"
    ],
    "outcome": "지각·기억 개념 이해",
    "caution": "AI 한계를 교육 소재로",
    "preset": {}
  },
  {
    "id": "psychology-2",
    "major": "심리학",
    "lab": "live",
    "title": "인지 왜곡 찾기 튜터",
    "summary": "학생이 걱정 상황을 말하면 AI가 근거를 묻는 질문으로 인지 왜곡을 스스로 찾게 돕습니다.",
    "steps": [
      "소크라테스식 튜터에 수업용 규칙을 추가한다",
      "가상 상황으로 연습한다",
      "왜곡 유형을 정리한다"
    ],
    "outcome": "인지 모델 이해",
    "caution": "치료 목적이 아닌 교육용",
    "preset": {
      "tutorPresetId": "socratic"
    }
  },
  {
    "id": "psychology-3",
    "major": "심리학",
    "lab": "translate",
    "title": "다문화 연구 참여자 안내 연습",
    "summary": "연구 참여 안내문을 통역으로 전달해 보고 동의 절차를 점검합니다.",
    "steps": [
      "안내문을 낭독한다",
      "통역 자막을 확인한다",
      "이해하기 어려운 표현을 고친다"
    ],
    "outcome": "연구 윤리 이해",
    "caution": "실제 참여자 대상 아님",
    "preset": {
      "translatePresetId": "intl-lecture"
    }
  },
  {
    "id": "psychology-4",
    "major": "심리학",
    "lab": "decision",
    "title": "개방형 응답 코딩 보조",
    "summary": "가상 설문 개방형 응답을 코딩 체계로 1차 분류하고 코더 간 일치도와 비교합니다.",
    "steps": [
      "코딩 체계를 선택지로 만든다",
      "가상 응답 CSV를 판단한다",
      "학생 코딩과 비교한다"
    ],
    "outcome": "질적 자료 코딩 이해",
    "caution": "연구 결과로 바로 쓰지 않음",
    "preset": {
      "decisionTab": "csv"
    }
  }
];
