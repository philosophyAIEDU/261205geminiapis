import type { EducationIdea } from './schema';

/** 건축·공간디자인 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const ARCHITECTURE_IDEAS: EducationIdea[] = [
  {
    "id": "architecture-1",
    "major": "건축·공간디자인",
    "lab": "genie",
    "title": "설계안 공간 걸어 보기 크리틱",
    "summary": "설계 콘셉트를 상상 세계로 만들어 걸어 보고 공간감을 비평합니다.",
    "steps": [
      "도서관 설계 시나리오를 연다",
      "밤 조명 등 변화를 준다",
      "공간감을 크리틱한다"
    ],
    "outcome": "공간 경험 비평",
    "caution": "치수·구조 부정확",
    "preset": {
      "genieScenarioId": "architecture-critique"
    }
  },
  {
    "id": "architecture-2",
    "major": "건축·공간디자인",
    "lab": "live",
    "title": "포트폴리오 발표 코치",
    "summary": "설계 포트폴리오 발표를 듣고 구조·명료성을 피드백합니다.",
    "steps": [
      "발표 코치를 고른다",
      "화면 공유로 도면을 보여준다",
      "피드백을 반영한다"
    ],
    "outcome": "설계 커뮤니케이션",
    "caution": "점수 없음",
    "preset": {
      "tutorPresetId": "presentation"
    }
  },
  {
    "id": "architecture-3",
    "major": "건축·공간디자인",
    "lab": "translate",
    "title": "해외 건축가 특강",
    "summary": "해외 건축가 특강을 한국어 자막으로 함께 듣습니다.",
    "steps": [
      "특강 모드를 선택한다",
      "건축 용어를 용어집에 넣는다",
      "핵심 개념을 정리한다"
    ],
    "outcome": "국제 설계 담론 이해",
    "caution": "연사 동의 필요",
    "preset": {
      "translatePresetId": "guest-talk"
    }
  },
  {
    "id": "architecture-4",
    "major": "건축·공간디자인",
    "lab": "decision",
    "title": "설계 이미지 요구조건 점검",
    "summary": "설계안 이미지가 과제 요구조건(배치도·단면 등)을 갖췄는지 점검합니다.",
    "steps": [
      "요구조건 질문을 만든다",
      "가상 이미지 파일을 올린다",
      "누락 항목을 확인한다"
    ],
    "outcome": "요구조건 관리",
    "caution": "최종 평가는 교수님",
    "preset": {
      "decisionTab": "file"
    }
  }
];
