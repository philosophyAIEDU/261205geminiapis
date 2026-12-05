import type { EducationIdea } from './schema';

/** 간호·보건(가상 사례) — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const NURSING_IDEAS: EducationIdea[] = [
  {
    "id": "nursing-1",
    "major": "간호·보건(가상 사례)",
    "lab": "genie",
    "title": "가상 병동 환경 안전 점검",
    "summary": "가상 병동 복도를 걸으며 낙상 위험 요소를 찾습니다(가상 환경).",
    "steps": [
      "병동 프롬프트를 만든다",
      "위험 요소를 기록한다",
      "안전 개선안을 제시한다"
    ],
    "outcome": "환경 안전 관찰력",
    "caution": "실제 의료 판단에 사용 금지",
    "preset": {}
  },
  {
    "id": "nursing-2",
    "major": "간호·보건(가상 사례)",
    "lab": "live",
    "title": "가상 환자 문진 연습",
    "summary": "AI가 가상 환자 역할을 맡아 문진 질문 순서를 연습합니다.",
    "steps": [
      "가상 환자 설정을 추가 규칙에 적는다",
      "문진을 진행한다",
      "빠진 질문을 점검한다"
    ],
    "outcome": "의사소통·문진 기술",
    "caution": "진단·처방 금지, 교육용",
    "preset": {
      "tutorPresetId": "oral-exam"
    }
  },
  {
    "id": "nursing-3",
    "major": "간호·보건(가상 사례)",
    "lab": "translate",
    "title": "외국인 환자 안내 연습",
    "summary": "외국인 환자에게 검사 안내를 통역으로 전달하는 상황을 연습합니다(가상).",
    "steps": [
      "안내 문장을 준비한다",
      "통역 후 숫자·시간을 재확인한다",
      "오역 위험을 정리한다"
    ],
    "outcome": "안전한 소통",
    "caution": "실제 임상 사용 금지(약관)",
    "preset": {
      "translatePresetId": "counsel"
    }
  },
  {
    "id": "nursing-4",
    "major": "간호·보건(가상 사례)",
    "lab": "decision",
    "title": "가상 간호기록 체크리스트 점검",
    "summary": "가상 간호기록이 필수 항목을 갖췄는지 예/아니요로 점검합니다.",
    "steps": [
      "필수 항목 질문을 만든다",
      "가상 기록으로 판단한다",
      "누락 항목을 토론한다"
    ],
    "outcome": "기록 완결성 이해",
    "caution": "가상 자료만, 임상 사용 금지",
    "preset": {
      "decisionTab": "custom"
    }
  }
];
