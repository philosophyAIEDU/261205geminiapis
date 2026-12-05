import type { EducationIdea } from './schema';

/** 교육학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const EDUCATION_MAJOR_IDEAS: EducationIdea[] = [
  {
    "id": "education-1",
    "major": "교육학",
    "lab": "genie",
    "title": "가상 교실 공간 설계 비평",
    "summary": "미래 교실을 상상 세계로 만들어 걸으며 학습 환경 이론으로 비평합니다.",
    "steps": [
      "교실 설계 프롬프트를 작성한다",
      "이동하며 동선·시야를 관찰한다",
      "학습 환경 이론으로 평가한다"
    ],
    "outcome": "학습 환경 분석력",
    "caution": "치수는 정확하지 않음",
    "preset": {
      "genieScenarioId": "architecture-critique"
    }
  },
  {
    "id": "education-2",
    "major": "교육학",
    "lab": "live",
    "title": "모의 수업 시연 코치",
    "summary": "예비교사가 5분 모의 수업을 하면 AI 코치가 잘한 점과 고칠 점을 하나씩 말합니다.",
    "steps": [
      "발표 리허설 코치를 고른다",
      "모의 수업 도입부를 시연한다",
      "피드백을 반영해 다시 시연한다"
    ],
    "outcome": "수업 시연 역량",
    "caution": "점수를 매기지 않음",
    "preset": {
      "tutorPresetId": "presentation"
    }
  },
  {
    "id": "education-3",
    "major": "교육학",
    "lab": "translate",
    "title": "다문화 학부모 상담 연습",
    "summary": "다문화 가정 학부모 상담 상황을 통역으로 연습합니다.",
    "steps": [
      "상담 통역 모드를 선택한다",
      "역할을 나눠 상담을 진행한다",
      "통역 시 주의할 표현을 정리한다"
    ],
    "outcome": "다문화 소통 역량",
    "caution": "가상 상황으로만 실습",
    "preset": {
      "translatePresetId": "counsel"
    }
  },
  {
    "id": "education-4",
    "major": "교육학",
    "lab": "decision",
    "title": "수업 성찰문 수준 분류",
    "summary": "예비교사 성찰문을 기술·분석·재구성 수준으로 분류해 성찰 깊이를 점검합니다.",
    "steps": [
      "성찰 수준표를 만든다",
      "가상 성찰문으로 판단한다",
      "검토 필요 항목을 함께 논의한다"
    ],
    "outcome": "성찰 수준 개념 이해",
    "caution": "최종 평가는 교수님이",
    "preset": {
      "decisionTab": "rubric"
    }
  }
];
