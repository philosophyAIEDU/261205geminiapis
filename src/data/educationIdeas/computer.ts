import type { EducationIdea } from './schema';

/** 컴퓨터공학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const COMPUTER_IDEAS: EducationIdea[] = [
  {
    "id": "computer-1",
    "major": "컴퓨터공학",
    "lab": "genie",
    "title": "게임 공간 프로토타입 체험",
    "summary": "레벨 디자인 아이디어를 상상 세계로 빠르게 걸어 보고 기획서를 다듬습니다.",
    "steps": [
      "레벨 설명을 프롬프트로 쓴다",
      "이동하며 동선을 확인한다",
      "기획서를 수정한다"
    ],
    "outcome": "공간 기획 프로토타이핑",
    "caution": "저작권 캐릭터 금지",
    "preset": {}
  },
  {
    "id": "computer-2",
    "major": "컴퓨터공학",
    "lab": "live",
    "title": "화면 공유 코드 리뷰 조교",
    "summary": "화면에 띄운 코드를 AI 조교와 함께 읽으며 오류 원인을 스스로 찾습니다.",
    "steps": [
      "코드 리뷰 조교를 고른다",
      "화면 공유를 켠다",
      "오류 줄에 대한 질문에 답한다"
    ],
    "outcome": "디버깅 사고력",
    "caution": "비밀키가 화면에 보이지 않게",
    "preset": {
      "tutorPresetId": "code"
    }
  },
  {
    "id": "computer-3",
    "major": "컴퓨터공학",
    "lab": "translate",
    "title": "국제 해커톤 팀 소통",
    "summary": "다국적 팀원과 아이디어 회의를 통역으로 진행합니다.",
    "steps": [
      "상담 통역 모드를 연다",
      "기술 용어를 유지 목록에 넣는다",
      "회의 결과를 정리한다"
    ],
    "outcome": "협업 소통",
    "caution": "코드 용어는 번역하지 않도록",
    "preset": {
      "translatePresetId": "counsel"
    }
  },
  {
    "id": "computer-4",
    "major": "컴퓨터공학",
    "lab": "decision",
    "title": "버그 리포트 분류",
    "summary": "가상 버그 리포트를 심각도·유형으로 분류해 우선순위를 정합니다.",
    "steps": [
      "심각도 점수·유형 선택지를 만든다",
      "리포트 CSV를 올린다",
      "분포로 우선순위를 정한다"
    ],
    "outcome": "이슈 관리 이해",
    "caution": "분류는 참고용",
    "preset": {
      "decisionTab": "csv"
    }
  }
];
