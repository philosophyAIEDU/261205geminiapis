import type { EducationIdea } from './schema';

/** 국어국문학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const KOREAN_IDEAS: EducationIdea[] = [
  {
    "id": "korean-1",
    "major": "국어국문학",
    "lab": "genie",
    "title": "소설 속 공간 걸어 보기",
    "summary": "현대소설의 배경(골목·하숙방 등)을 상상 세계로 만들어 걸어 본 뒤 묘사 문장과 비교합니다.",
    "steps": [
      "소설 속 공간 묘사 문장을 골라 프롬프트로 옮긴다",
      "세계를 걸으며 본 것을 메모한다",
      "원문 묘사와 AI 장면의 차이를 토론한다"
    ],
    "outcome": "공간 묘사가 서사에 주는 효과를 설명할 수 있다",
    "caution": "AI 장면은 작품 해석의 하나일 뿐임을 안내",
    "preset": {
      "genieScenarioId": "hanok-village"
    }
  },
  {
    "id": "korean-2",
    "major": "국어국문학",
    "lab": "live",
    "title": "시 낭독 후 질문 튜터",
    "summary": "학생이 시를 낭독하면 AI가 정답 대신 해석의 근거를 묻는 질문을 던집니다.",
    "steps": [
      "소크라테스식 튜터에 작품명과 범위를 설정한다",
      "학생이 낭독 후 자신의 해석을 말한다",
      "AI 질문에 답하며 근거를 보완한다"
    ],
    "outcome": "해석의 근거를 텍스트에서 찾는 습관",
    "caution": "AI가 작품 정보를 틀릴 수 있음",
    "preset": {
      "tutorPresetId": "socratic"
    }
  },
  {
    "id": "korean-3",
    "major": "국어국문학",
    "lab": "translate",
    "title": "한국 문학 해외 소개 발표",
    "summary": "유학생에게 한국 현대시를 소개하며 원문과 통역을 비교해 번역의 어려움을 체험합니다.",
    "steps": [
      "짧은 시를 한국어로 낭독한다",
      "통역 결과 자막을 원문과 비교한다",
      "번역에서 사라진 뉘앙스를 정리한다"
    ],
    "outcome": "번역 불가능성과 문화적 함의 이해",
    "caution": "저작권 있는 작품은 수업 범위 안에서만",
    "preset": {
      "translatePresetId": "compare"
    }
  },
  {
    "id": "korean-4",
    "major": "국어국문학",
    "lab": "decision",
    "title": "글쓰기 과제 1차 루브릭 점검",
    "summary": "논증 에세이를 루브릭(이해·논리·근거)으로 1차 점검하고, 검토 필요 항목만 교수님이 집중해서 봅니다.",
    "steps": [
      "루브릭 수준 설명을 수업에 맞게 고친다",
      "가상 과제로 결과를 확인한다",
      "신뢰도가 낮은 항목을 직접 검토한다"
    ],
    "outcome": "채점 기준의 명확성 점검",
    "caution": "최종 점수는 교수님이 결정",
    "preset": {
      "decisionTab": "rubric"
    }
  }
];
