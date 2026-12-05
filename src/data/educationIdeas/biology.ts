import type { EducationIdea } from './schema';

/** 생명과학 — 🔴 모든 사례는 가상 수업 아이디어입니다. */
export const BIOLOGY_IDEAS: EducationIdea[] = [
  {
    "id": "biology-1",
    "major": "생명과학",
    "lab": "genie",
    "title": "세포 속 탐험",
    "summary": "거대한 식물 세포 속을 떠다니며 세포 소기관을 관찰합니다.",
    "steps": [
      "세포 탐험 시나리오를 연다",
      "빛·수분 변화를 일으킨다",
      "교과서 그림과 비교한다"
    ],
    "outcome": "세포 구조 이해",
    "caution": "과장된 표현 확인",
    "preset": {
      "genieScenarioId": "cell-voyage"
    }
  },
  {
    "id": "biology-2",
    "major": "생명과학",
    "lab": "live",
    "title": "실험 원리 질문 튜터",
    "summary": "실험 원리를 바로 설명하지 않고 변인을 묻는 튜터와 대화합니다.",
    "steps": [
      "소크라테스식 튜터에 실험명을 넣는다",
      "학생이 가설을 말한다",
      "변인 통제 질문에 답한다"
    ],
    "outcome": "탐구 설계 능력",
    "caution": "안전 수칙은 교수님이 안내",
    "preset": {
      "tutorPresetId": "socratic"
    }
  },
  {
    "id": "biology-3",
    "major": "생명과학",
    "lab": "translate",
    "title": "국제 공동연구 화상 회의",
    "summary": "해외 연구실과의 회의를 통역 자막으로 진행해 봅니다.",
    "steps": [
      "회의 모드를 선택한다",
      "학명·약어를 유지 목록에 넣는다",
      "회의록을 내려받는다"
    ],
    "outcome": "국제 협업 역량",
    "caution": "미발표 데이터 주의",
    "preset": {
      "translatePresetId": "guest-talk"
    }
  },
  {
    "id": "biology-4",
    "major": "생명과학",
    "lab": "decision",
    "title": "실험 보고서 PDF 요건 점검",
    "summary": "실험 보고서 PDF가 목적·방법·결과·결론을 갖췄는지 점검합니다.",
    "steps": [
      "요건 질문을 만든다",
      "가상 보고서 PDF를 올린다",
      "검토 필요 항목을 확인한다"
    ],
    "outcome": "보고서 구조 이해",
    "caution": "최종 평가는 교수님",
    "preset": {
      "decisionTab": "file"
    }
  }
];
