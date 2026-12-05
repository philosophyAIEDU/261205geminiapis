import type { EducationIdea } from './schema';

/** 경제학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const ECONOMICS_IDEAS: EducationIdea[] = [
  {
    "id": "economics-1",
    "major": "경제학",
    "lab": "genie",
    "title": "가상 시장 거리 관찰",
    "summary": "가상 시장 거리를 걸으며 수요·공급 변화 상황(E/Q)을 관찰합니다.",
    "steps": [
      "시장 공간을 연다",
      "손님 증가 등 변화를 일으킨다",
      "가격 변화 가설을 세운다"
    ],
    "outcome": "경제 개념의 상황 적용",
    "caution": "장면은 상상",
    "preset": {
      "genieScenarioId": "retail-case"
    }
  },
  {
    "id": "economics-2",
    "major": "경제학",
    "lab": "live",
    "title": "개념 설명 조교와 그래프 읽기",
    "summary": "화면에 수요·공급 그래프를 공유하고 조교와 함께 이동 원인을 설명합니다.",
    "steps": [
      "개념 설명 조교를 고른다",
      "그래프를 화면 공유한다",
      "이동 원인을 말로 설명한다"
    ],
    "outcome": "그래프 해석력",
    "caution": "화면 공유 시 2분 상한",
    "preset": {
      "tutorPresetId": "concept"
    }
  },
  {
    "id": "economics-3",
    "major": "경제학",
    "lab": "translate",
    "title": "유학생 경제원론 강의 통역",
    "summary": "경제원론 강의를 유학생 언어로 통역하고 용어집으로 일관성을 높입니다.",
    "steps": [
      "용어집에 경제 용어를 넣는다",
      "강의 일부를 통역한다",
      "유학생 이해도를 확인한다"
    ],
    "outcome": "포용적 강의 운영",
    "caution": "중요 공지는 서면 병행",
    "preset": {
      "translatePresetId": "intl-lecture"
    }
  },
  {
    "id": "economics-4",
    "major": "경제학",
    "lab": "decision",
    "title": "정책 기사 논조 분류",
    "summary": "경제 정책 기사(가상)를 찬성·반대·중립 논조로 분류합니다.",
    "steps": [
      "논조 선택지를 만든다",
      "기사 요약을 넣어 판단한다",
      "신뢰도가 낮은 기사를 토론한다"
    ],
    "outcome": "미디어 리터러시",
    "caution": "가상 기사 사용",
    "preset": {
      "decisionTab": "custom"
    }
  }
];
