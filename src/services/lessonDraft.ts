/**
 * 수업안 초안 생성기
 * - LessonDraftGenerator 인터페이스로 분리해 두어, 나중에 다른 생성기(예: 교수님이 직접 연결하는 AI 생성기)로
 *   바꿀 수 있게 했습니다. 현재 구현은 TemplateGenerator(규칙 기반 템플릿)뿐이며 API를 호출하지 않습니다.
 * - 🔴 템플릿 결과는 "초안"입니다. 교수님이 검토·수정한 뒤 사용합니다.
 */
import { z } from 'zod';
import type { LabId } from '../config/models';
import { LABS } from '../data/labs';
import { EDUCATION_IDEAS } from '../data/educationIdeas';

export const LessonInputSchema = z.object({
  course: z.string().trim().min(1, '과목명을 입력해 주세요').max(80),
  major: z.string().trim().max(40),
  audience: z.enum(['1-2학년', '3-4학년', '대학원', '교양(전 학년)']),
  classSize: z.number().int().min(1).max(500),
  minutes: z.number().int().min(20).max(240),
  goals: z.array(z.string().trim().min(1).max(200)).min(1, '학습 목표를 하나 이상 입력해 주세요').max(5),
  labs: z.array(z.enum(['genie', 'live', 'translate', 'decision'])).min(1, 'API를 하나 이상 골라 주세요'),
  ideaId: z.string().optional(),
  assessment: z.enum(['none', 'reflection', 'rubric', 'presentation']),
  ethicsChecked: z.array(z.string()),
});
export type LessonInput = z.infer<typeof LessonInputSchema>;

export interface LessonSection {
  phase: '도입' | '전개' | '정리';
  minutes: number;
  title: string;
  activities: string[];
  lab?: LabId;
}

export interface LessonDraft {
  title: string;
  meta: Array<[string, string]>;
  goals: string[];
  sections: LessonSection[];
  preparation: string[];
  ethics: string[];
  assessment: string[];
  costNotes: string[];
  generator: string;
}

export interface LessonDraftGenerator {
  readonly name: string;
  generate(input: LessonInput): LessonDraft;
}

export const ETHICS_ITEMS: Array<{ id: string; label: string }> = [
  { id: 'consent', label: '학생에게 AI 사용 목적·데이터 전송(Google)을 미리 안내하고 동의를 받는다' },
  { id: 'no-pii', label: '실명·학번·연락처 등 개인정보를 AI에 넣지 않는다' },
  { id: 'human-final', label: 'AI 결과는 참고용이며 최종 판단·점수는 교수가 정한다' },
  { id: 'imagined', label: 'AI가 만든 장면·답변은 사실이 아닐 수 있음을 알린다' },
  { id: 'opt-out', label: 'AI 사용을 원하지 않는 학생을 위한 대체 활동을 준비한다' },
];

export const ASSESSMENT_LABEL: Record<LessonInput['assessment'], string> = {
  none: '평가 없음(참여 중심)',
  reflection: '성찰 일지',
  rubric: '루브릭 과제',
  presentation: '발표·토론',
};

const LAB_ACTIVITY: Record<LabId, { prep: string[]; activity: (goal: string) => string[]; cost: string }> = {
  genie: {
    prep: ['유료 티어 Gemini API 키(Genie 4는 무료 티어 없음)', '세계 설명 프롬프트(영어 권장)와 관찰 질문 3개', '프로젝터·키보드'],
    activity: (g) => [
      `교수 시연: 상상 세계를 60초 동안 탐색하며 "${g}"와 관련된 장면을 관찰한다`,
      '학생은 관찰 질문지에 본 것·의심스러운 것을 기록한다',
      'AI 장면과 실제 자료(사료·도면·교재)를 비교하며 토론한다',
    ],
    cost: 'Genie 4: 공식 가격 기준 약 $0.10/초 — 60초 시연 1회 약 $6(추정치, 실제 청구액 아님)',
  },
  live: {
    prep: ['Gemini API 키', 'AI 튜터 역할 지시문(실험실의 프리셋에서 시작)', '마이크·스피커'],
    activity: (g) => [
      `AI 튜터와 3~5분 음성 대화로 "${g}"에 대한 자기 생각을 말해 본다`,
      'AI가 던진 질문 중 가장 어려웠던 것을 자막에서 골라 짝과 나눈다',
      '대화 자막을 내려받아 생각이 바뀐 지점을 표시한다',
    ],
    cost: 'Gemini 4 Live: 유료 티어 오디오 입력 약 $0.005/분 + 출력 약 $0.018/분(추정치)',
  },
  translate: {
    prep: ['Gemini API 키', '언어 쌍 선택과 전공 용어집', '연사·참여자 동의'],
    activity: (g) => [
      `한국어로 "${g}" 관련 핵심 내용을 말하고 통역 자막을 함께 본다`,
      '원문 자막과 번역 자막을 비교해 의미가 달라진 표현을 찾는다',
      '중요한 숫자·용어는 서면으로 다시 확인한다',
    ],
    cost: 'Gemini 4 Live Translate: 유료 티어 약 $0.0368/분(추정치)',
  },
  decision: {
    prep: ['Gemini API 키', '판단 기준(루브릭·분류 선택지)', '가상 또는 개인정보를 지운 자료'],
    activity: (g) => [
      `"${g}"를 판단할 기준(질문)을 학생과 함께 만든다`,
      'Decision 1로 자료를 1차 분류하고 확률 분포를 본다',
      '신뢰도가 낮은 "검토 필요" 항목을 교수·학생이 직접 판단해 기준을 다듬는다',
    ],
    cost: 'Gemini Decision 1: 유료 티어 입력 1M 토큰당 $0.10, 출력 0(추정치)',
  },
};

const ASSESSMENT_PLAN: Record<LessonInput['assessment'], string[]> = {
  none: ['참여 관찰 중심. 별도 점수를 매기지 않습니다.'],
  reflection: ['수업 후 성찰 일지: "AI가 보여 준 것 중 믿을 수 있는 것과 없는 것은?"', 'AI 대화 기록·관찰 메모를 근거로 첨부'],
  rubric: ['루브릭(이해·논리·근거·태도) 기반 과제', 'Decision 1 1차 점검은 참고용 — 최종 점수는 교수가 결정'],
  presentation: ['모둠 발표·토론: AI 결과를 비판적으로 검토한 과정을 발표', '동료 평가지 병행'],
};

/** 규칙 기반 템플릿 생성기 — 외부 호출 없음, 같은 입력이면 같은 결과 */
export class TemplateGenerator implements LessonDraftGenerator {
  readonly name = '템플릿 생성기(규칙 기반, AI 호출 없음)';

  generate(input: LessonInput): LessonDraft {
    const intro = Math.max(5, Math.round(input.minutes * 0.15));
    const wrap = Math.max(5, Math.round(input.minutes * 0.2));
    const body = input.minutes - intro - wrap;
    const per = Math.floor(body / input.labs.length);
    const idea = EDUCATION_IDEAS.find((i) => i.id === input.ideaId);
    const mainGoal = input.goals[0];

    const sections: LessonSection[] = [
      {
        phase: '도입',
        minutes: intro,
        title: '동기 유발과 안내',
        activities: [
          `오늘의 질문 제시: "${mainGoal}"`,
          `사용할 AI(${input.labs.map((l) => LABS[l].apiName).join(', ')})가 무엇이고 무엇을 못 하는지 1분 설명`,
          '데이터가 Google로 전송된다는 점과 개인정보를 넣지 않는 규칙 안내',
        ],
      },
      ...input.labs.map((l, idx): LessonSection => {
        const fromIdea = idea && idea.lab === l ? idea.steps : null;
        return {
          phase: '전개',
          minutes: idx === input.labs.length - 1 ? body - per * (input.labs.length - 1) : per,
          title: fromIdea ? `${LABS[l].koName}: ${idea!.title}` : `${LABS[l].koName} 활동`,
          activities: fromIdea ?? LAB_ACTIVITY[l].activity(input.goals[idx] ?? mainGoal),
          lab: l,
        };
      }),
      {
        phase: '정리',
        minutes: wrap,
        title: '성찰과 정리',
        activities: ['AI 결과에서 배운 것과 의심스러운 것을 한 문장씩 정리', ...input.goals.map((g) => `목표 점검: ${g}`), '다음 시간 예고'],
      },
    ];

    return {
      title: `${input.course} — ${idea ? idea.title : `${input.labs.map((l) => LABS[l].apiName).join('·')} 활용 수업`}`,
      meta: [
        ['과목', input.course],
        ['전공', input.major || '-'],
        ['대상', input.audience],
        ['인원', `${input.classSize}명`],
        ['시간', `${input.minutes}분`],
        ['평가', ASSESSMENT_LABEL[input.assessment]],
      ],
      goals: input.goals,
      sections,
      preparation: [...new Set(input.labs.flatMap((l) => LAB_ACTIVITY[l].prep))],
      ethics: ETHICS_ITEMS.map((e) => `${input.ethicsChecked.includes(e.id) ? '[x]' : '[ ]'} ${e.label}`),
      assessment: ASSESSMENT_PLAN[input.assessment],
      costNotes: input.labs.map((l) => LAB_ACTIVITY[l].cost),
      generator: this.name,
    };
  }
}

export function draftToMarkdown(d: LessonDraft): string {
  const out: string[] = [`# ${d.title}`, '', ...d.meta.map(([k, v]) => `- **${k}**: ${v}`), '', '## 학습 목표', ...d.goals.map((g, i) => `${i + 1}. ${g}`), '', '## 수업 흐름'];
  for (const s of d.sections) {
    out.push('', `### ${s.phase} (${s.minutes}분) — ${s.title}`, ...s.activities.map((a) => `- ${a}`));
  }
  out.push('', '## 준비물', ...d.preparation.map((p) => `- ${p}`));
  out.push('', '## 윤리 체크리스트', ...d.ethics.map((e) => `- ${e}`));
  out.push('', '## 평가', ...d.assessment.map((a) => `- ${a}`));
  out.push('', '## 예상 비용(공식 단가 기반 추정치, 실제 청구액 아님)', ...d.costNotes.map((c) => `- ${c}`));
  out.push('', `> 이 수업안은 ${d.generator}로 만든 초안입니다. 교수님이 검토·수정한 뒤 사용하세요.`, '> 필로소피 AI 교육 LAB · https://philosophyaiedu.com/');
  return out.join('\n');
}

export function draftToText(d: LessonDraft): string {
  return draftToMarkdown(d)
    .replace(/^#+\s*/gm, '')
    .replace(/\*\*/g, '')
    .replace(/^> /gm, '');
}

/** localStorage 저장 — 🔴 명시적 동의 후에만, API 키는 절대 포함하지 않음(입력 스키마에 키 필드가 없음) */
export const LESSON_STORAGE_KEY = 'pae-lab.lesson-draft.v1';

export function saveLessonInput(input: LessonInput): void {
  const safe = LessonInputSchema.parse(input); // 스키마 밖 필드(혹시 모를 키 등)는 제거됨
  localStorage.setItem(LESSON_STORAGE_KEY, JSON.stringify(safe));
}

export function loadLessonInput(): LessonInput | null {
  try {
    const raw = localStorage.getItem(LESSON_STORAGE_KEY);
    if (!raw) return null;
    const r = LessonInputSchema.safeParse(JSON.parse(raw));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

export function clearLessonInput(): void {
  localStorage.removeItem(LESSON_STORAGE_KEY);
}
