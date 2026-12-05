import type { EducationIdea } from './schema';

/** 법학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const LAW_IDEAS: EducationIdea[] = [
  {
    "id": "law-1",
    "major": "법학",
    "lab": "genie",
    "title": "사건 현장 상상 재구성",
    "summary": "가상 사건의 장소를 상상 세계로 만들어 진술과 공간의 모순을 찾아봅니다.",
    "steps": [
      "가상 사건 진술서를 읽는다",
      "현장 프롬프트로 세계를 만든다",
      "진술과 공간의 차이를 정리한다"
    ],
    "outcome": "사실관계 분석",
    "caution": "실제 사건·인물 사용 금지",
    "preset": {}
  },
  {
    "id": "law-2",
    "major": "법학",
    "lab": "live",
    "title": "구술 변론 연습관",
    "summary": "AI 면접관이 쟁점을 하나씩 질문하는 구술 변론 연습을 합니다.",
    "steps": [
      "구술시험 연습관을 고른다",
      "쟁점과 범위를 지시문에 넣는다",
      "답변 후 빠진 요소를 보완한다"
    ],
    "outcome": "법적 논증 표현력",
    "caution": "합격·점수 판정 없음",
    "preset": {
      "tutorPresetId": "oral-exam"
    }
  },
  {
    "id": "law-3",
    "major": "법학",
    "lab": "translate",
    "title": "외국인 대상 법률 안내 연습",
    "summary": "외국인 주민 법률 안내 상황을 통역으로 연습합니다.",
    "steps": [
      "상담 통역 모드를 연다",
      "법률 용어를 용어집에 넣는다",
      "오역이 위험한 표현을 정리한다"
    ],
    "outcome": "법률 소통의 정확성",
    "caution": "실제 법률 자문 아님",
    "preset": {
      "translatePresetId": "counsel"
    }
  },
  {
    "id": "law-4",
    "major": "법학",
    "lab": "decision",
    "title": "판례 요약 쟁점 분류",
    "summary": "가상 판례 요약을 쟁점 유형(계약·불법행위 등)으로 분류합니다.",
    "steps": [
      "쟁점 선택지를 만든다",
      "판례 요약을 넣는다",
      "AI 분류와 학생 분류를 비교한다"
    ],
    "outcome": "쟁점 파악력",
    "caution": "법적 판단 아님",
    "preset": {
      "decisionTab": "custom"
    }
  }
];
