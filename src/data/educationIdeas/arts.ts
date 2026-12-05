import type { EducationIdea } from './schema';

/** 예술·디자인 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const ARTS_IDEAS: EducationIdea[] = [
  {
    "id": "arts-1",
    "major": "예술·디자인",
    "lab": "genie",
    "title": "그림 한 장에서 시작하는 세계",
    "summary": "학생이 그린 풍경 그림을 시작 장면으로 넣어 걸어 볼 수 있는 세계로 확장합니다.",
    "steps": [
      "자작 그림을 16:9로 준비한다",
      "참조 이미지로 세계를 시작한다",
      "원작과 AI 확장을 비교한다"
    ],
    "outcome": "시각 표현의 확장",
    "caution": "타인 저작물 사용 금지",
    "preset": {}
  },
  {
    "id": "arts-2",
    "major": "예술·디자인",
    "lab": "live",
    "title": "작품 설명 리허설 코치",
    "summary": "졸업 전시 작품 설명을 연습하고 피드백을 받습니다.",
    "steps": [
      "발표 코치를 고른다",
      "카메라로 작품을 비춘다",
      "설명 구조를 다듬는다"
    ],
    "outcome": "작품 설명 능력",
    "caution": "영상 사용 시 2분 상한",
    "preset": {
      "tutorPresetId": "presentation"
    }
  },
  {
    "id": "arts-3",
    "major": "예술·디자인",
    "lab": "translate",
    "title": "해외 작가 온라인 대담",
    "summary": "해외 작가와의 대담을 통역 자막으로 진행합니다.",
    "steps": [
      "특강 모드를 선택한다",
      "작품명을 유지 목록에 넣는다",
      "대담 내용을 정리한다"
    ],
    "outcome": "국제 예술 담론 이해",
    "caution": "녹화 시 동의 필요",
    "preset": {
      "translatePresetId": "guest-talk"
    }
  },
  {
    "id": "arts-4",
    "major": "예술·디자인",
    "lab": "decision",
    "title": "포트폴리오 이미지 요건 점검",
    "summary": "포트폴리오 이미지가 제출 요건(해상도·구성)을 갖췄는지 1차 점검합니다.",
    "steps": [
      "요건 질문을 만든다",
      "가상 이미지를 올린다",
      "누락 요건을 확인한다"
    ],
    "outcome": "제출 요건 관리",
    "caution": "예술적 가치 판단 아님",
    "preset": {
      "decisionTab": "file"
    }
  }
];
