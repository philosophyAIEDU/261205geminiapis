import { AlertTriangle, CheckCircle2, FlaskConical } from 'lucide-react';
import type { Answer, DecisionResponse } from '../../types/decisionApi';
import type { DecisionQuestion } from '../../types/decision';
import { DEFAULT_REVIEW_THRESHOLD } from '../../types/decision';
import { modeLevel, needsReview, noulLabel, pct, summarize } from '../../utils/scoring';
import { estimateDecisionCostUsd, formatUsd } from '../../config/pricing';
import { ProbabilityBars } from '../charts/ProbabilityBars';
import { SiteCalcLabel } from '../common/badges';
import { Term } from '../common/Term';

function ReviewChip({ a, q }: { a: Answer; q: DecisionQuestion }) {
  const review = needsReview(a, q);
  return review ? (
    <span className="chip border-gold/60 bg-gold-soft text-gold-ink">
      <AlertTriangle aria-hidden className="h-4 w-4" /> 교수님 검토 필요(신뢰도 {pct(a.confidence)} &lt; 기준 {pct(q.reviewThreshold ?? DEFAULT_REVIEW_THRESHOLD)})
    </span>
  ) : (
    <span className="chip border-ok/40 bg-ok-soft text-ok">
      <CheckCircle2 aria-hidden className="h-4 w-4" /> 신뢰도 {pct(a.confidence)}
    </span>
  );
}

function AnswerBody({ q, a }: { q: DecisionQuestion; a: Answer }) {
  if (a.type === 'noul') {
    return (
      <div>
        <p className="text-lg">
          <strong>{noulLabel(a.noul)}</strong> 쪽에 가까움 · "예"일 확률 <strong>{pct(a.noul)}</strong>
        </p>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-line" role="img" aria-label={`예일 확률 ${pct(a.noul)}`}>
          <div className="h-full rounded-full bg-[#4A7FB5]" style={{ width: pct(a.noul) }} />
        </div>
        {(q.trueDescription || q.falseDescription) && (
          <p className="mt-2 text-sm text-muted">
            예 = {q.trueDescription || '(설명 없음)'} / 아니요 = {q.falseDescription || '(설명 없음)'}
          </p>
        )}
      </div>
    );
  }
  if (a.type === 'choice') {
    const desc = new Map((q.options ?? []).map((o) => [o.id, o.description]));
    const rows = Object.entries(a.probabilities)
      .sort((x, y) => y[1] - x[1])
      .map(([id, p]) => ({ label: desc.get(id) ? `${desc.get(id)}` : id, value: p, top: id === a.choice }));
    return (
      <div>
        <p className="text-lg">
          선택: <strong>{desc.get(a.choice) ?? a.choice}</strong> <code className="text-sm text-muted">({a.choice})</code>
        </p>
        <ProbabilityBars rows={rows} title={`${q.label} 보기별 확률`} />
      </div>
    );
  }
  const levels = q.levels ?? Object.values(a.legend);
  const m = modeLevel(a);
  const rows = levels.map((l, i) => ({ label: `수준 ${i} · ${l}`, value: a.probabilities[String(i)] ?? 0, top: i === m }));
  return (
    <div>
      <p className="text-lg">
        가장 가능성 높은 수준: <strong>{m} / {levels.length - 1}</strong> — {levels[m] ?? a.legend[String(m)]}
      </p>
      <p className="text-sm text-muted">
        <Term explain="수준별 확률로 가중 평균한 값입니다. 공식 응답의 score 값이며, 수준 사이 값이 나올 수 있어 참고용으로만 보여 드립니다.">기댓값</Term>(공식 score): {a.score.toFixed(2)}
      </p>
      <ProbabilityBars rows={rows} title={`${q.label} 수준별 확률`} />
    </div>
  );
}

export function ResultView({
  questions,
  response,
  raw,
  elapsedMs,
  example,
}: {
  questions: DecisionQuestion[];
  response: DecisionResponse;
  raw?: unknown;
  elapsedMs?: number;
  example: boolean;
}) {
  const answers = response.answers ?? {};
  const sum = summarize(questions, answers);
  const tokens = response.usage?.total_input_tokens;
  return (
    <section aria-label="판단 결과" className={`mt-6 space-y-4 rounded-card ${example ? 'example-frame p-4' : ''}`} data-testid="decision-result" data-example={example}>
      {example && (
        <p className="flex items-center gap-2 font-bold text-ink">
          <FlaskConical aria-hidden className="h-5 w-5" /> 예시 결과 — 실제 AI API 실행 결과가 아닙니다. 형식을 보여 드리기 위한 가짜 숫자입니다.
        </p>
      )}
      <div className="card flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
        {sum.weightedPercent != null && (
          <p>
            루브릭 가중 환산 <strong className="text-xl">{sum.weightedPercent.toFixed(0)}점</strong> / 100 <SiteCalcLabel />
            <span className="ml-2 text-sm text-muted">(기댓값 기준 {sum.weightedPercentEV?.toFixed(0)}점)</span>
          </p>
        )}
        <p>
          검토 필요 항목 <strong>{sum.reviewKeys.length}</strong>개
        </p>
        {tokens != null && (
          <p className="text-sm text-muted">
            입력 {tokens.toLocaleString()} 토큰 · 유료 티어 기준 예상 {formatUsd(estimateDecisionCostUsd(tokens))} <SiteCalcLabel />
          </p>
        )}
        {elapsedMs != null && <p className="text-sm text-muted">응답 {(elapsedMs / 1000).toFixed(1)}초</p>}
      </div>

      <ul className="grid gap-4 lg:grid-cols-2">
        {questions.map((q) => {
          const a = answers[q.key];
          return (
            <li key={q.key} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h4 className="text-base">
                  {q.label} <span className="text-sm font-normal text-muted">({q.type})</span>
                </h4>
                {a && <ReviewChip a={a} q={q} />}
              </div>
              <p className="mt-1 text-sm text-muted">{q.instructions}</p>
              <div className="mt-3">{a ? <AnswerBody q={q} a={a} /> : <p className="text-danger">이 질문에 대한 답이 응답에 없습니다.</p>}</div>
            </li>
          );
        })}
      </ul>

      <p className="text-sm text-muted">
        Decision 1은 판단 이유를 글로 쓰지 않습니다. 위 숫자는 근거 설명이 아니라 확률이며, 최종 판단·성적은 교수님이 결정합니다. 이 사이트는 성적을 자동 확정하거나 학생에게 보내지 않습니다.
      </p>
      {raw !== undefined && (
        <details className="text-sm">
          <summary className="cursor-pointer font-medium">원본 응답 JSON 보기</summary>
          <pre className="mt-2 max-h-96 overflow-auto rounded-lg bg-ink p-3 text-xs text-white">{JSON.stringify(raw, null, 2)}</pre>
        </details>
      )}
    </section>
  );
}
