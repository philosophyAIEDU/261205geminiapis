import { useId, useState } from 'react';
import { Play, Square } from 'lucide-react';
import type { DecisionQuestion, QuestionSet } from '../../types/decision';
import type { SampleText } from '../../data/sampleAssignments';
import type { LabContext } from '../lab/LabShell';
import { useDecisionRun } from '../../hooks/useDecisionRun';
import { QuestionEditor } from './QuestionEditor';
import { ResultView } from './ResultView';
import { ErrorNotice } from '../common/ErrorNotice';
import { Accordion } from '../common/Accordion';

const MAX_TEXT = 60_000;

/** 글 1편 + 판단 기준 → Decision 1 (과제 평가·연구 분류·질문 분류 공통) */
export function TextJudgeTab({
  ctx,
  template,
  samples,
  inputLabel,
  action,
  showFinalScore = false,
}: {
  ctx: LabContext;
  template: QuestionSet;
  samples: SampleText[];
  inputLabel: string;
  action: string;
  showFinalScore?: boolean;
}) {
  const id = useId();
  const [questions, setQuestions] = useState<DecisionQuestion[]>(() => structuredClone(template.questions));
  const [text, setText] = useState(samples[0]?.text ?? '');
  const [finalScore, setFinalScore] = useState('');
  const [finalMemo, setFinalMemo] = useState('');
  const { state, run, cancel, dialog } = useDecisionRun(ctx.mode, ctx.apiKey);
  const running = state.status === 'running';

  return (
    <div className="space-y-5">
      {samples.length > 0 && (
        <fieldset>
          <legend className="label">가상 예시 자료 고르기</legend>
          <div className="flex flex-wrap gap-2">
            {samples.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`btn-secondary text-sm ${text === s.text ? 'border-gold bg-gold-soft' : ''}`}
                aria-pressed={text === s.text}
                onClick={() => setText(s.text)}
              >
                {s.title} <span className="text-muted">· {s.note}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <div>
        <label className="label" htmlFor={`${id}-text`}>
          {inputLabel}
        </label>
        <textarea id={`${id}-text`} className="input min-h-[220px]" value={text} maxLength={MAX_TEXT} onChange={(e) => setText(e.target.value)} aria-describedby={`${id}-hint`} />
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {text.length.toLocaleString()} / {MAX_TEXT.toLocaleString()}자 · 실제 학생 이름·학번 등 개인정보를 넣지 마세요.
        </p>
      </div>

      <Accordion title={`판단 기준 보기·수정 (${questions.length}개 질문)`}>
        <QuestionEditor value={questions} onChange={setQuestions} name={template.name} />
      </Accordion>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" disabled={running || !text.trim()} onClick={() => void run(text, questions, { action })}>
          <Play aria-hidden className="h-4 w-4" /> {ctx.mode === 'example' ? '예시 결과 보기' : '판단 실행'}
        </button>
        {running && (
          <button type="button" className="btn-danger" onClick={cancel}>
            <Square aria-hidden className="h-4 w-4" /> 중지
          </button>
        )}
        <p role="status" aria-live="polite" className="self-center text-muted">
          {running ? '판단 중입니다…' : ''}
        </p>
      </div>

      {state.status === 'error' && state.error && <ErrorNotice error={state.error} raw={state.raw} />}
      {state.status === 'done' && state.response && state.questions && (
        <ResultView questions={state.questions} response={state.response} raw={state.raw} elapsedMs={state.elapsedMs} example={!!state.example} />
      )}

      {showFinalScore && state.status === 'done' && (
        <section className="card space-y-3 border-2 border-gold p-4" aria-labelledby={`${id}-final`}>
          <h4 id={`${id}-final`} className="text-base">
            교수님 최종 판단 (직접 입력)
          </h4>
          <p className="text-sm text-muted">AI 결과는 참고용입니다. 최종 점수와 피드백은 교수님이 정합니다. 이 입력은 어디에도 전송·저장되지 않습니다.</p>
          <div className="grid gap-3 md:grid-cols-[160px_1fr]">
            <div>
              <label className="label" htmlFor={`${id}-score`}>
                최종 점수
              </label>
              <input id={`${id}-score`} className="input" inputMode="decimal" value={finalScore} onChange={(e) => setFinalScore(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor={`${id}-memo`}>
                교수님 메모·피드백
              </label>
              <textarea id={`${id}-memo`} className="input min-h-[80px]" value={finalMemo} onChange={(e) => setFinalMemo(e.target.value)} />
            </div>
          </div>
        </section>
      )}
      {dialog}
    </div>
  );
}
