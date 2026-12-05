import type { EducationIdea } from './schema';

/** 경영학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const BUSINESS_IDEAS: EducationIdea[] = [
  {
    "id": "business-1",
    "major": "경영학",
    "lab": "genie",
    "title": "가상 매장 동선 관찰",
    "summary": "이름 없는 가상 상점을 걸으며 진열·동선을 관찰하고 개선안을 제안합니다.",
    "steps": [
      "상점 관찰 시나리오를 연다",
      "손님 동선 변화(E키)를 관찰한다",
      "개선안을 발표한다"
    ],
    "outcome": "소매 공간 분석",
    "caution": "실제 브랜드를 넣지 않음",
    "preset": {
      "genieScenarioId": "retail-case"
    }
  },
  {
    "id": "business-2",
    "major": "경영학",
    "lab": "live",
    "title": "고객 응대 롤플레이",
    "summary": "AI가 까다로운 고객 역할을 맡고 학생이 응대하는 롤플레이를 합니다.",
    "steps": [
      "추가 규칙에 고객 역할을 적는다",
      "학생이 응대한다",
      "자막으로 응대를 복기한다"
    ],
    "outcome": "서비스 커뮤니케이션",
    "caution": "개인정보를 묻지 않음",
    "preset": {
      "tutorPresetId": "debate"
    }
  },
  {
    "id": "business-3",
    "major": "경영학",
    "lab": "translate",
    "title": "해외 바이어 미팅 연습",
    "summary": "해외 바이어와의 미팅을 통역으로 진행해 보며 협상 표현을 익힙니다.",
    "steps": [
      "상담 통역 모드로 역할을 나눈다",
      "제품 소개와 가격 협상을 한다",
      "오역 위험 표현을 정리한다"
    ],
    "outcome": "국제 비즈니스 소통",
    "caution": "숫자 통역은 반드시 재확인",
    "preset": {
      "translatePresetId": "counsel"
    }
  },
  {
    "id": "business-4",
    "major": "경영학",
    "lab": "decision",
    "title": "고객 리뷰 감성·주제 분류",
    "summary": "가상 고객 리뷰 CSV를 감성 점수와 주제로 분류해 분포를 봅니다.",
    "steps": [
      "감성·주제 기준을 만든다",
      "가상 리뷰 CSV를 올린다",
      "분포 그래프로 개선 우선순위를 정한다"
    ],
    "outcome": "데이터 기반 의사결정",
    "caution": "한 행=한 요청",
    "preset": {
      "decisionTab": "csv"
    }
  }
];
