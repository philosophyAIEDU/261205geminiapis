import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Download, Printer, Save, Trash2 } from 'lucide-react';
import { PageHeader, Notice } from '../components/common/ui';
import { EDUCATION_IDEAS, MAJORS } from '../data/educationIdeas';
import { LABS } from '../data/labs';
import type { LabId } from '../config/models';
import {
  ASSESSMENT_LABEL,
  ETHICS_ITEMS,
  LessonInputSchema,
  TemplateGenerator,
  clearLessonInput,
  draftToMarkdown,
  draftToText,
  loadLessonInput,
  saveLessonInput,
  type LessonDraftGenerator,
  type LessonInput,
} from '../services/lessonDraft';
import { downloadJson, downloadText, stamp } from '../utils/download';

const STEPS = ['기본 정보', '학습 목표', 'API·아이디어', '평가·윤리', '미리보기·내보내기'] as const;
const LAB_ORDER: LabId[] = ['genie', 'live', 'translate', 'decision'];
const generator: LessonDraftGenerator = new TemplateGenerator();

const EMPTY: LessonInput = {
  course: '',
  major: '',
  audience: '1-2학년',
  classSize: 30,
  minutes: 75,
  goals: [''],
  labs: [],
  ideaId: undefined,
  assessment: 'reflection',
  ethicsChecked: [],
};

function initialFromIdea(ideaId?: string): LessonInput {
  const idea = EDUCATION_IDEAS.find((i) => i.id === ideaId);
  if (!idea) return EMPTY;
  return { ...EMPTY, major: idea.major, labs: [idea.lab], ideaId: idea.id, goals: [idea.outcome] };
}

/** 단계별 검증 — 통과하면 null, 아니면 첫 오류 메시지 */
function stepError(step: number, v: LessonInput): string | null {
  if (step === 0) {
    if (!v.course.trim()) return '과목명을 입력해 주세요.';
    if (!(v.minutes >= 20 && v.minutes <= 240)) return '수업 시간은 20~240분 사이로 입력해 주세요.';
    if (!(v.classSize >= 1 && v.classSize <= 500)) return '인원은 1~500명 사이로 입력해 주세요.';
  }
  if (step === 1 && !v.goals.some((g) => g.trim())) return '학습 목표를 하나 이상 입력해 주세요.';
  if (step === 2 && v.labs.length === 0) return 'API를 하나 이상 골라 주세요.';
  return null;
}

export default function LessonBuilderPage() {
  const id = useId();
  const loc = useLocation();
  const ideaFromState = (loc.state as { ideaId?: string } | null)?.ideaId;
  const [v, setV] = useState<LessonInput>(() => initialFromIdea(ideaFromState));
  const [step, setStep] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [saved, setSaved] = useState<LessonInput | null>(null);
  const [msg, setMsg] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // 저장본이 있는지만 확인(자동으로 불러오지 않음)
    setSaved(loadLessonInput());
  }, []);

  const go = (n: number) => {
    for (let i = step; i < n; i++) {
      const e = stepError(i, v);
      if (e) {
        setErr(e);
        setStep(i);
        return;
      }
    }
    setErr(null);
    setStep(n);
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const clean: LessonInput = useMemo(() => ({ ...v, goals: v.goals.map((g) => g.trim()).filter(Boolean) }), [v]);
  const draft = useMemo(() => {
    const r = LessonInputSchema.safeParse(clean);
    return r.success ? generator.generate(r.data) : null;
  }, [clean]);

  const ideasForLabs = EDUCATION_IDEAS.filter((i) => v.labs.includes(i.lab) && (!v.major || i.major === v.major));
  const set = <K extends keyof LessonInput>(k: K, val: LessonInput[K]) => setV((o) => ({ ...o, [k]: val }));
  const toggle = <T,>(arr: T[], x: T) => (arr.includes(x) ? arr.filter((a) => a !== x) : [...arr, x]);

  return (
    <div>
      <PageHeader
        eyebrow="Lesson Builder"
        title="수업안 빌더"
        description="5단계 질문에 답하면 AI 실험실을 활용한 수업안 초안을 만들어 드립니다. 이 빌더는 정해진 템플릿으로 초안을 만들며 API를 호출하지 않으므로 비용이 들지 않습니다."
      />

      {saved && step === 0 && (
        <Notice tone="info" className="no-print mb-6" title="이 브라우저에 저장된 수업안 입력이 있습니다">
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setV(saved);
                setMsg('저장된 입력을 불러왔습니다.');
              }}
            >
              불러오기
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                clearLessonInput();
                setSaved(null);
                setMsg('저장된 입력을 삭제했습니다.');
              }}
            >
              <Trash2 aria-hidden className="h-4 w-4" /> 저장본 삭제
            </button>
          </div>
        </Notice>
      )}

      <nav aria-label="수업안 만들기 단계" className="no-print mb-6">
        <ol className="flex flex-wrap gap-2">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === step ? 'step' : undefined}
                className={`chip min-h-[44px] px-4 ${i === step ? 'bg-ink text-card' : i < step ? 'bg-gold-soft text-gold-ink' : 'bg-card text-muted'}`}
              >
                {i + 1}. {s}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <section className="card p-6" aria-labelledby={`${id}-h`}>
        <h2 id={`${id}-h`} ref={headingRef} tabIndex={-1} className="no-print mb-5 text-2xl outline-none">
          {step + 1}단계 · {STEPS[step]}
        </h2>

        {step === 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label" htmlFor={`${id}-course`}>
                과목명 (필수)
              </label>
              <input id={`${id}-course`} className="input" value={v.course} maxLength={80} onChange={(e) => set('course', e.target.value)} placeholder="예: 철학의 이해" />
            </div>
            <div>
              <label className="label" htmlFor={`${id}-major`}>
                전공 분야
              </label>
              <select id={`${id}-major`} className="input" value={v.major} onChange={(e) => set('major', e.target.value)}>
                <option value="">선택 안 함</option>
                {MAJORS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor={`${id}-aud`}>
                대상
              </label>
              <select id={`${id}-aud`} className="input" value={v.audience} onChange={(e) => set('audience', e.target.value as LessonInput['audience'])}>
                {(['1-2학년', '3-4학년', '대학원', '교양(전 학년)'] as const).map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor={`${id}-min`}>
                  수업 시간(분)
                </label>
                <input id={`${id}-min`} type="number" min={20} max={240} className="input" value={v.minutes} onChange={(e) => set('minutes', Number(e.target.value))} />
              </div>
              <div>
                <label className="label" htmlFor={`${id}-size`}>
                  인원(명)
                </label>
                <input id={`${id}-size`} type="number" min={1} max={500} className="input" value={v.classSize} onChange={(e) => set('classSize', Number(e.target.value))} />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <fieldset>
            <legend className="mb-3 text-muted">이번 수업이 끝났을 때 학생이 할 수 있게 될 일을 적어 주세요(최대 5개). 첫 번째 목표가 수업의 중심 질문이 됩니다.</legend>
            <div className="space-y-3">
              {v.goals.map((g, i) => (
                <div key={i} className="flex gap-2">
                  <label className="sr-only" htmlFor={`${id}-goal-${i}`}>
                    학습 목표 {i + 1}
                  </label>
                  <input
                    id={`${id}-goal-${i}`}
                    className="input"
                    value={g}
                    maxLength={200}
                    placeholder={i === 0 ? '예: 사고실험을 활용해 개념의 경계를 설명할 수 있다' : `학습 목표 ${i + 1}`}
                    onChange={(e) => set('goals', v.goals.map((x, j) => (j === i ? e.target.value : x)))}
                  />
                  {v.goals.length > 1 && (
                    <button type="button" className="btn btn-ghost" aria-label={`학습 목표 ${i + 1} 삭제`} onClick={() => set('goals', v.goals.filter((_, j) => j !== i))}>
                      <Trash2 aria-hidden className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {v.goals.length < 5 && (
              <button type="button" className="btn btn-secondary mt-3" onClick={() => set('goals', [...v.goals, ''])}>
                목표 추가
              </button>
            )}
          </fieldset>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <fieldset>
              <legend className="mb-3 font-semibold">사용할 API (여러 개 선택 가능)</legend>
              <div className="grid gap-3 md:grid-cols-2">
                {LAB_ORDER.map((l) => (
                  <label key={l} className={`card flex cursor-pointer gap-3 p-4 ${v.labs.includes(l) ? `border-2 ${LABS[l].color.border}` : ''}`}>
                    <input type="checkbox" className="mt-1 h-5 w-5" checked={v.labs.includes(l)} onChange={() => setV((o) => ({ ...o, labs: toggle(o.labs, l), ideaId: undefined }))} />
                    <span>
                      <span className="block font-bold">
                        {LABS[l].apiName} · {LABS[l].koName}
                      </span>
                      <span className="block text-sm text-muted">{LABS[l].explainer.oneLiner}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            {v.labs.length > 0 && (
              <div>
                <label className="label" htmlFor={`${id}-idea`}>
                  참고할 활용 아이디어(선택) — {v.major || '전체 전공'}
                </label>
                <select id={`${id}-idea`} className="input" value={v.ideaId ?? ''} onChange={(e) => set('ideaId', e.target.value || undefined)}>
                  <option value="">사용 안 함(기본 활동 템플릿)</option>
                  {ideasForLabs.map((i) => (
                    <option key={i.id} value={i.id}>
                      [{LABS[i.lab].apiName}] {i.major} — {i.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <fieldset>
              <legend className="mb-3 font-semibold">평가 방식</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {(Object.keys(ASSESSMENT_LABEL) as LessonInput['assessment'][]).map((a) => (
                  <label key={a} className="flex min-h-[44px] items-center gap-3">
                    <input type="radio" name={`${id}-assess`} className="h-5 w-5" checked={v.assessment === a} onChange={() => set('assessment', a)} />
                    {ASSESSMENT_LABEL[a]}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-3 font-semibold">윤리 체크리스트 — 수업 전에 준비된 항목에 표시하세요</legend>
              <div className="space-y-2">
                {ETHICS_ITEMS.map((e) => (
                  <label key={e.id} className="flex min-h-[44px] items-start gap-3">
                    <input type="checkbox" className="mt-1 h-5 w-5" checked={v.ethicsChecked.includes(e.id)} onChange={() => set('ethicsChecked', toggle(v.ethicsChecked, e.id))} />
                    {e.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {step === 4 &&
          (draft ? (
            <div>
              <Notice tone="warn" className="no-print mb-5">
                아래는 템플릿으로 만든 <strong>초안</strong>입니다. 교수님의 수업 맥락에 맞게 검토·수정해 사용하세요. 비용은 공식 단가 기반 추정치입니다.
              </Notice>
              <article className="lesson-print space-y-5">
                <h3 className="text-2xl">{draft.title}</h3>
                <dl className="grid gap-2 sm:grid-cols-3">
                  {draft.meta.map(([k, val]) => (
                    <div key={k} className="rounded-lg bg-bg p-3">
                      <dt className="text-sm text-muted">{k}</dt>
                      <dd className="font-semibold">{val}</dd>
                    </div>
                  ))}
                </dl>
                <div>
                  <h4 className="text-lg">학습 목표</h4>
                  <ol className="mt-2 list-decimal pl-6">
                    {draft.goals.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h4 className="text-lg">수업 흐름</h4>
                  <ol className="mt-2 space-y-3">
                    {draft.sections.map((s, i) => (
                      <li key={i} className={`card border-l-4 p-4 ${s.lab ? LABS[s.lab].color.border : 'border-line'}`}>
                        <p className="font-bold">
                          {s.phase} · {s.minutes}분 — {s.title}
                        </p>
                        <ul className="mt-2 list-disc pl-5">
                          {s.activities.map((a) => (
                            <li key={a}>{a}</li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>
                </div>
                {(
                  [
                    ['준비물', draft.preparation],
                    ['윤리 체크리스트', draft.ethics],
                    ['평가', draft.assessment],
                    ['예상 비용(추정치, 실제 청구액 아님)', draft.costNotes],
                  ] as const
                ).map(([h, items]) => (
                  <div key={h}>
                    <h4 className="text-lg">{h}</h4>
                    <ul className="mt-2 list-disc pl-5">
                      {items.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                <p className="text-sm text-muted">생성 방식: {draft.generator} · 필로소피 AI 교육 LAB</p>
              </article>

              <div className="no-print mt-6 flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary" onClick={() => downloadText(`수업안-${stamp()}.md`, draftToMarkdown(draft), 'text/markdown;charset=utf-8')}>
                  <Download aria-hidden className="h-4 w-4" /> Markdown(.md)
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => downloadText(`수업안-${stamp()}.txt`, draftToText(draft))}>
                  <Download aria-hidden className="h-4 w-4" /> 텍스트(.txt)
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => downloadJson(`수업안-${stamp()}.json`, { input: clean, draft })}>
                  <Download aria-hidden className="h-4 w-4" /> JSON
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
                  <Printer aria-hidden className="h-4 w-4" /> 인쇄 / PDF로 저장
                </button>
              </div>

              <fieldset className="no-print mt-6 rounded-xl border border-line p-4">
                <legend className="px-1 font-semibold">이 브라우저에 입력 저장(선택)</legend>
                <label className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1 h-5 w-5" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                  <span>
                    수업안 <strong>입력값</strong>(과목·목표·선택한 API 등)을 이 브라우저의 localStorage에 저장하는 데 동의합니다. API 키는 저장되지 않으며, 공용 PC에서는 저장하지 마세요.
                  </span>
                </label>
                <button
                  type="button"
                  className="btn btn-secondary mt-3"
                  disabled={!consent}
                  onClick={() => {
                    saveLessonInput(clean);
                    setSaved(clean);
                    setMsg('이 브라우저에 저장했습니다. 수업안 빌더 첫 단계에서 불러오거나 삭제할 수 있습니다.');
                  }}
                >
                  <Save aria-hidden className="h-4 w-4" /> 저장하기
                </button>
              </fieldset>
            </div>
          ) : (
            <Notice tone="warn">입력값에 빠진 항목이 있습니다. 앞 단계로 돌아가 확인해 주세요.</Notice>
          ))}

        {err && (
          <p role="alert" className="no-print mt-5 font-semibold text-danger">
            {err}
          </p>
        )}
        <p role="status" aria-live="polite" className="no-print mt-3 text-ok">
          {msg}
        </p>

        <div className="no-print mt-6 flex justify-between gap-2 border-t border-line pt-5">
          <button type="button" className="btn btn-secondary" disabled={step === 0} onClick={() => go(step - 1)}>
            <ArrowLeft aria-hidden className="h-4 w-4" /> 이전
          </button>
          {step < STEPS.length - 1 && (
            <button type="button" className="btn btn-primary" onClick={() => go(step + 1)}>
              다음 <ArrowRight aria-hidden className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
