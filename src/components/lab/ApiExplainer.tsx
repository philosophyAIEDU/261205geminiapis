import { ArrowRight, BookOpen, Check, Coins, ListOrdered, Sparkles, X } from 'lucide-react';
import type { LabId } from '../../config/models';
import { MODEL_IDS } from '../../config/models';
import { CHECKED_AT, SOURCES } from '../../config/sources';
import { LABS } from '../../data/labs';
import { Term } from '../common/Term';
import { ExternalLink } from '../common/ui';

export const LAB_DOC_URL: Record<LabId, string> = {
  genie: SOURCES.genieGuide,
  live: SOURCES.liveOverview,
  translate: SOURCES.translateGuide,
  decision: SOURCES.decisionsGuide,
};

/**
 * 초보자용 API 설명 — "이 API가 무엇이고, 무엇을 넣으면 무엇이 나오며, 이 사이트에서 실제로 무슨 일이 일어나는지"
 * 실험실·가이드·비교 페이지에서 같은 내용을 재사용합니다.
 */
export function ApiExplainer({ lab, headingLevel = 2 }: { lab: LabId; headingLevel?: 2 | 3 }) {
  const meta = LABS[lab];
  const e = meta.explainer;
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const Sub = headingLevel === 2 ? 'h3' : 'h4';
  return (
    <section aria-labelledby={`explain-${lab}`} className="space-y-6">
      <div>
        <H id={`explain-${lab}`} className="flex items-center gap-2 text-2xl">
          <BookOpen aria-hidden className={`h-6 w-6 ${meta.color.text}`} />
          {meta.apiName}, 처음이신가요?
        </H>
        <p className="mt-3 text-lg font-semibold">{e.oneLiner}</p>
        <p className={`mt-3 rounded-lg border-l-[3px] ${meta.color.border} ${meta.color.bg} p-4`}>
          <span className="font-semibold">쉽게 비유하면 · </span>
          {e.analogy}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
        <div className="card p-4">
          <Sub className="text-base">넣는 것(입력)</Sub>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {e.inputs.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="flex items-center justify-center" aria-hidden>
          <ArrowRight className={`h-8 w-8 rotate-90 md:rotate-0 ${meta.color.text}`} />
        </div>
        <div className="card p-4">
          <Sub className="text-base">나오는 것(출력)</Sub>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {e.outputs.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-4">
          <Sub className="flex items-center gap-2 text-base text-ok">
            <Check aria-hidden className="h-5 w-5" /> 할 수 있는 것
          </Sub>
          <ul className="mt-2 space-y-1">
            {e.can.map((x) => (
              <li key={x} className="flex gap-2">
                <span aria-hidden className="text-ok">
                  ✓
                </span>
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <Sub className="flex items-center gap-2 text-base text-danger">
            <X aria-hidden className="h-5 w-5" /> 할 수 없는 것 · 주의할 점
          </Sub>
          <ul className="mt-2 space-y-1">
            {e.cannot.map((x) => (
              <li key={x} className="flex gap-2">
                <span aria-hidden className="text-danger">
                  !
                </span>
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card p-4">
        <Sub className="flex items-center gap-2 text-base">
          <ListOrdered aria-hidden className="h-5 w-5" /> 이 사이트에서 실제로 일어나는 일
        </Sub>
        <ol className="mt-2 space-y-1">
          {e.howItWorks.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </div>

      <div className="card p-4">
        <Sub className="text-base">꼭 알아 둘 용어</Sub>
        <p className="mt-1 text-sm text-muted">밑줄 친 용어를 누르거나 마우스를 올리면 설명이 나타납니다.</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {e.terms.map((t) => (
            <li key={t.term}>
              <Term explain={t.meaning}>{t.term}</Term>
            </li>
          ))}
        </ul>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium">용어 설명 한꺼번에 펼쳐 보기</summary>
          <dl className="mt-2 grid gap-2 sm:grid-cols-[auto_1fr]">
            {e.terms.map((t) => (
              <div key={t.term} className="contents">
                <dt className="font-semibold">{t.term}</dt>
                <dd className="text-muted">{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </details>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-4">
          <Sub className="flex items-center gap-2 text-base">
            <Coins aria-hidden className="h-5 w-5 text-gold-ink" /> 비용 감각
          </Sub>
          <p className="mt-2">{e.costSense}</p>
          <p className="mt-2 text-sm text-muted">추정치이며 실제 청구액은 Google 결제 페이지에서 확인하세요.</p>
        </div>
        <div className="card p-4">
          <Sub className="text-base">이런 수업에 잘 맞아요</Sub>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {e.bestFor.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <Sub className="flex items-center gap-2 text-base">
            <Sparkles aria-hidden className="h-5 w-5 text-gold-ink" /> 처음 해 볼 3단계
          </Sub>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {e.firstSteps.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </div>
      </div>

      <p className="text-sm text-muted">
        모델 이름: <code className="rounded bg-line/60 px-1">{MODEL_IDS[lab]}</code> · 공식 문서:{' '}
        <ExternalLink href={LAB_DOC_URL[lab]}>{meta.apiName} 가이드</ExternalLink> · 확인일 {CHECKED_AT}
      </p>
    </section>
  );
}
