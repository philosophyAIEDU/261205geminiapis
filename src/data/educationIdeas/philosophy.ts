import type { EducationIdea } from './schema';

/** 철학·윤리 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const PHILOSOPHY_IDEAS: EducationIdea[] = [
  {
    "id": "philosophy-1",
    "major": "철학·윤리",
    "lab": "genie",
    "title": "사고실험 공간 체험",
    "summary": "\"경험 기계\" 같은 사고실험의 배경을 상상 세계로 만들어 걸어 본 뒤 직관을 토론합니다.",
    "steps": [
      "사고실험 장면을 프롬프트로 만든다",
      "체험 후 첫 직관을 기록한다",
      "직관의 근거를 논증으로 정리한다"
    ],
    "outcome": "사고실험을 통한 개념 분석",
    "caution": "체험이 논증을 대신하지 않음",
    "preset": {}
  },
  {
    "id": "philosophy-2",
    "major": "철학·윤리",
    "lab": "live",
    "title": "반론을 던지는 토론 상대",
    "summary": "학생 주장의 가장 약한 전제를 찾아 정중하게 반론하는 AI와 토론합니다.",
    "steps": [
      "토론 상대 프리셋을 고른다",
      "학생이 주장을 2분간 말한다",
      "반론에 답한 뒤 논증을 수정한다"
    ],
    "outcome": "논증 구조화와 반론 대응",
    "caution": "AI 반론도 검토 대상",
    "preset": {
      "tutorPresetId": "debate"
    }
  },
  {
    "id": "philosophy-3",
    "major": "철학·윤리",
    "lab": "translate",
    "title": "다국어 철학 카페",
    "summary": "유학생과 한국 학생이 같은 질문에 대해 통역을 통해 의견을 나눕니다.",
    "steps": [
      "상담·면담 모드로 방향 전환을 익힌다",
      "한 질문에 번갈아 답한다",
      "문화별 관점 차이를 정리한다"
    ],
    "outcome": "다문화 관점 비교",
    "caution": "통역 오류에 유의",
    "preset": {
      "translatePresetId": "counsel"
    }
  },
  {
    "id": "philosophy-4",
    "major": "철학·윤리",
    "lab": "decision",
    "title": "논증 오류 유형 분류",
    "summary": "학생이 제출한 짧은 논증을 허수아비·성급한 일반화 등 오류 유형으로 분류해 봅니다.",
    "steps": [
      "오류 유형 선택지를 만든다",
      "가상 논증 문장으로 판단한다",
      "AI 분류와 학생 분류를 비교한다"
    ],
    "outcome": "오류 개념의 정교화",
    "caution": "AI 판단 이유는 제공되지 않음",
    "preset": {
      "decisionTab": "custom"
    }
  }
];
