import type { EducationIdea } from './schema';

/** 물리·지구과학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const PHYSICS_IDEAS: EducationIdea[] = [
  {
    "id": "physics-1",
    "major": "물리·지구과학",
    "lab": "genie",
    "title": "화성 기지 환경 탐사",
    "summary": "붉은 사막 행성의 가상 기지 주변을 탐사하며 환경 조건을 추론합니다.",
    "steps": [
      "화성 기지 시나리오를 연다",
      "먼지 폭풍 변화를 일으킨다",
      "과학적 오류를 찾는다"
    ],
    "outcome": "환경 조건 추론",
    "caution": "상상 장면임을 안내",
    "preset": {
      "genieScenarioId": "mars-base"
    }
  },
  {
    "id": "physics-2",
    "major": "물리·지구과학",
    "lab": "live",
    "title": "문제 풀이 힌트 튜터",
    "summary": "물리 문제를 화면 공유하고 단계별 힌트만 받으며 스스로 풉니다.",
    "steps": [
      "힌트부터 방식으로 설정한다",
      "문제를 화면 공유한다",
      "막힌 단계에서만 힌트를 받는다"
    ],
    "outcome": "문제 해결 전략",
    "caution": "계산 오류 가능",
    "preset": {
      "tutorPresetId": "concept"
    }
  },
  {
    "id": "physics-3",
    "major": "물리·지구과학",
    "lab": "translate",
    "title": "유학생 실험 안전 교육",
    "summary": "실험실 안전 수칙을 유학생 언어로 통역합니다.",
    "steps": [
      "강의 통역 모드를 연다",
      "안전 용어를 용어집에 넣는다",
      "서면 안내와 병행한다"
    ],
    "outcome": "포용적 안전 교육",
    "caution": "안전 공지는 서면 필수",
    "preset": {
      "translatePresetId": "intl-lecture"
    }
  },
  {
    "id": "physics-4",
    "major": "물리·지구과학",
    "lab": "decision",
    "title": "학생 질문 자동 분류",
    "summary": "수업 게시판의 가상 질문을 개념·과제·행정으로 분류합니다.",
    "steps": [
      "질문 유형 템플릿을 쓴다",
      "가상 질문을 판단한다",
      "긴급 질문부터 답한다"
    ],
    "outcome": "수업 운영 효율화",
    "caution": "분류는 참고용",
    "preset": {
      "decisionTab": "questions"
    }
  }
];
