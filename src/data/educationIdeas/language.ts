import type { EducationIdea } from './schema';

/** 영어·외국어교육 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const LANGUAGE_IDEAS: EducationIdea[] = [
  {
    "id": "language-1",
    "major": "영어·외국어교육",
    "lab": "genie",
    "title": "가상 공간 속 상황 회화",
    "summary": "공항·카페 같은 상상 공간을 걸으며 보이는 것을 목표 언어로 묘사합니다.",
    "steps": [
      "상황 공간 프롬프트를 만든다",
      "이동하며 보이는 사물을 목표 언어로 말한다",
      "짝과 묘사를 비교한다"
    ],
    "outcome": "공간·사물 어휘의 맥락적 사용",
    "caution": "간판 글자는 정확하지 않음",
    "preset": {}
  },
  {
    "id": "language-2",
    "major": "영어·외국어교육",
    "lab": "live",
    "title": "AI 회화 파트너와 말하기 연습",
    "summary": "학생 수준에 맞춰 짧게 말하고 틀린 표현을 자연스럽게 고쳐 주는 회화 상대와 연습합니다.",
    "steps": [
      "외국어 회화 파트너 프리셋에 수준을 설정한다",
      "주제 상황을 정해 3분 대화한다",
      "자막을 내려받아 고쳐진 표현을 정리한다"
    ],
    "outcome": "말하기 유창성과 자기 수정",
    "caution": "음성은 Google로 전송됨을 안내",
    "preset": {
      "tutorPresetId": "conversation"
    }
  },
  {
    "id": "language-3",
    "major": "영어·외국어교육",
    "lab": "translate",
    "title": "원문·번역 자막 비교 학습",
    "summary": "학생이 한국어로 말한 문장과 통역 결과를 비교하며 자연스러운 표현을 익힙니다.",
    "steps": [
      "한국어 문장을 말한다",
      "번역 자막을 보고 더 자연스러운 표현을 토론한다",
      "같은 의미를 직접 목표 언어로 말해 본다"
    ],
    "outcome": "번역 표현 분석력",
    "caution": "통역 결과가 정답은 아님",
    "preset": {
      "translatePresetId": "compare"
    }
  },
  {
    "id": "language-4",
    "major": "영어·외국어교육",
    "lab": "decision",
    "title": "말하기 녹음 과제 수준 판정 보조",
    "summary": "발표 녹음 파일을 유창성·정확성 수준표로 1차 판단합니다.",
    "steps": [
      "수준표를 4단계로 만든다",
      "가상 녹음 파일을 올려 판단한다",
      "교수님이 직접 들은 판단과 비교한다"
    ],
    "outcome": "평가 기준의 일관성 점검",
    "caution": "실제 학생 목소리 대신 가상 자료",
    "preset": {
      "decisionTab": "file"
    }
  }
];
