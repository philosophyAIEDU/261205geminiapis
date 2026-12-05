import { ArrowDown, ArrowRight, ArrowUp, Check, Coins, HelpCircle, ListOrdered, MessageCircleQuestion, Sparkles, Theater, X } from 'lucide-react';
import type { LabId } from '../../config/models';
import { MODEL_IDS } from '../../config/models';
import { CHECKED_AT, SOURCES } from '../../config/sources';
import { LABS } from '../../data/labs';
import { API_DEEP_DIVE, type SceneStep } from '../../data/apiDeepDive';
import { Term } from '../common/Term';
import { ExternalLink } from '../common/ui';
import { LabIcon } from './LabIcon';
import { LAB_STYLE } from './labStyle';

export const LAB_DOC_URL: Record<LabId, string> = {
  genie: SOURCES.genieGuide,
  live: SOURCES.liveOverview,
  translate: SOURCES.translateGuide,
  decision: SOURCES.decisionsGuide,
};

const ROLE_STYLE: Record<SceneStep['who'], string> = {
  교수님: 'bg-gold-soft text-gold-ink',
  학생: 'bg-ok-soft text-ok',
  AI: '',
  '이 사이트': 'bg-bg text-muted border border-line',
};

/** "① 문장" 처럼 앞에 붙은 원문자 번호를 떼어 냄(번호는 화면에서 따로 그림) */
const stripNum = (s: string) => s.replace(/^[①-⑳]\s*/, '');

/**
 * 초보자용 API 설명 — 무엇이고, 무엇을 넣으면 무엇이 나오며, 수업에서 어떻게 보이고, 무엇을 조심해야 하는지
 * 실험실·가이드·비교·"API 쉽게 배우기" 페이지에서 같은 내용을 재사용합니다.
 */
export function ApiExplainer({ lab, headingLevel = 2 }: { lab: LabId; headingLevel?: 2 | 3 }) {
  const meta = LABS[lab];
  const e = meta.explainer;
  const d = API_DEEP_DIVE[lab];
  const st = LAB_STYLE[lab];
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const Sub = headingLevel === 2 ? 'h3' : 'h4';
  return (
    <section aria-labelledby={`explain-${lab}`} className="space-y-8">
      {/* 1. 한 줄 정의 + 비유 */}
      <div>
        <div className="flex items-start gap-4">
          <LabIcon lab={lab} size="lg" />
          <div>
            <H id={`explain-${lab}`} className="text-2xl">
              {meta.apiName}, 처음이신가요?
            </H>
            <p className="mt-2 text-lg font-semibold leading-relaxed">{e.oneLiner}</p>
          </div>
        </div>
        <div className={`mt-5 rounded-card border ${st.border} ${st.wash} p-5`}>
          <p className={`text-sm font-bold ${st.ink}`}>쉽게 비유하면</p>
          <p className="mt-1 leading-relaxed">{e.analogy}</p>
        </div>
      </div>

      {/* 2. 숫자로 보는 핵심 */}
      <div>
        <Sub className="text-lg">숫자로 보는 핵심</Sub>
        <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {d.numbers.map((n) => (
            <div key={n.label} className="rounded-lg border border-line bg-card p-4">
              <dd className={`text-xl font-bold tracking-tight ${st.ink}`}>{n.value}</dd>
              <dt className="mt-1 text-sm text-muted">{n.label}</dt>
            </div>
          ))}
        </dl>
      </div>

      {/* 3. 입력 → API → 출력 */}
      <div>
        <Sub className="text-lg">무엇을 넣으면 무엇이 나오나요?</Sub>
        <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
          <div className="rounded-lg border border-line bg-bg p-4">
            <p className="font-bold">넣는 것(입력)</p>
            <ul className="mt-2 space-y-1.5">
              {e.inputs.map((x) => (
                <li key={x} className="flex gap-2">
                  <span aria-hidden className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${st.solid}`} />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col items-center justify-center gap-1 py-1" aria-hidden>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${st.softText}`}>{meta.apiName}</span>
            <ArrowRight className={`h-6 w-6 rotate-90 md:rotate-0 ${st.ink}`} />
          </div>
          <div className={`rounded-lg border ${st.border} ${st.soft} p-4`}>
            <p className="font-bold">나오는 것(출력)</p>
            <ul className="mt-2 space-y-1.5">
              {e.outputs.map((x) => (
                <li key={x} className="flex gap-2">
                  <span aria-hidden className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${st.solid}`} />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 4. 수업 한 장면 */}
      <div className="rounded-card border border-line bg-card p-5 sm:p-6">
        <Sub className="flex items-center gap-2 text-lg">
          <Theater aria-hidden className={`h-5 w-5 ${st.ink}`} /> 수업 한 장면으로 이해하기
        </Sub>
        <p className="mt-1 font-semibold">{d.scene.title}</p>
        <p className="text-sm text-muted">이해를 돕기 위한 가상의 장면입니다. AI의 실제 답변과는 다를 수 있습니다.</p>
        <ol className="mt-4 space-y-3 border-l-2 border-line pl-5">
          {d.scene.steps.map((s, i) => (
            <li key={i} className="relative">
              <span aria-hidden className={`absolute -left-[1.6rem] top-1.5 h-3 w-3 rounded-full border-2 border-card ${s.who === 'AI' ? st.solid : 'bg-[#9aa3b1]'}`} />
              <span className={`mr-2 inline-block rounded-md px-2 py-0.5 text-xs font-bold ${s.who === 'AI' ? st.softText : ROLE_STYLE[s.who]}`}>{s.who}</span>
              <span className="leading-relaxed">{s.text}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* 5. 실제로 주고받는 내용 */}
      <div>
        <Sub className="text-lg">실제로 무엇이 오가나요?</Sub>
        <p className="mt-1 text-sm text-muted">컴퓨터끼리 주고받는 내용을 쉬운 말로 옮겼습니다(설명용 그림이며 실제 데이터 형식과는 다릅니다).</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-line bg-card p-4">
            <p className="flex items-center gap-2 font-bold">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-ink text-card">
                <ArrowUp aria-hidden className="h-4 w-4" />
              </span>
              Google로 보내는 것
            </p>
            <ul className="mt-3 space-y-2">
              {d.exchange.send.map((x) => (
                <li key={x} className="rounded-md bg-bg px-3 py-2 text-[0.95rem]">
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-card p-4">
            <p className="flex items-center gap-2 font-bold">
              <span className={`inline-flex h-7 w-7 items-center justify-center rounded-md ${st.tile}`}>
                <ArrowDown aria-hidden className="h-4 w-4" />
              </span>
              Google에서 돌아오는 것
            </p>
            <ul className="mt-3 space-y-2">
              {d.exchange.receive.map((x) => (
                <li key={x} className={`rounded-md px-3 py-2 text-[0.95rem] ${st.soft}`}>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 6. 할 수 있는 것 / 없는 것 */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-ok/25 bg-ok-soft p-4">
          <Sub className="flex items-center gap-2 text-base text-ok">
            <Check aria-hidden className="h-5 w-5" /> 할 수 있는 것
          </Sub>
          <ul className="mt-2 space-y-1.5">
            {e.can.map((x) => (
              <li key={x} className="flex gap-2">
                <Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-ok" />
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-danger/25 bg-danger-soft p-4">
          <Sub className="flex items-center gap-2 text-base text-danger">
            <X aria-hidden className="h-5 w-5" /> 할 수 없는 것 · 주의할 점
          </Sub>
          <ul className="mt-2 space-y-1.5">
            {e.cannot.map((x) => (
              <li key={x} className="flex gap-2">
                <X aria-hidden className="mt-1 h-4 w-4 shrink-0 text-danger" />
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 7. 이 사이트에서 일어나는 일 */}
      <div>
        <Sub className="flex items-center gap-2 text-lg">
          <ListOrdered aria-hidden className={`h-5 w-5 ${st.ink}`} /> 버튼을 누르면 이 사이트에서 일어나는 일
        </Sub>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {e.howItWorks.map((x, i) => (
            <li key={x} className="rounded-lg border border-line bg-card p-4">
              <span aria-hidden className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${st.tile}`}>
                {i + 1}
              </span>
              <p className="mt-2 text-[0.95rem] leading-relaxed">{stripNum(x)}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* 8. 흔한 오해 */}
      <div>
        <Sub className="flex items-center gap-2 text-lg">
          <HelpCircle aria-hidden className={`h-5 w-5 ${st.ink}`} /> 흔한 오해와 사실
        </Sub>
        <ul className="mt-3 grid gap-3 md:grid-cols-3">
          {d.myths.map((m) => (
            <li key={m.myth} className="overflow-hidden rounded-lg border border-line bg-card">
              <p className="flex gap-2 bg-danger-soft px-4 py-3 text-[0.95rem]">
                <span className="font-bold text-danger">오해</span>
                <span>{m.myth}</span>
              </p>
              <p className="flex gap-2 px-4 py-3 text-[0.95rem]">
                <span className="shrink-0 font-bold text-ok">사실</span>
                <span>{m.fact}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* 9. 자주 묻는 질문 */}
      <div>
        <Sub className="flex items-center gap-2 text-lg">
          <MessageCircleQuestion aria-hidden className={`h-5 w-5 ${st.ink}`} /> 자주 묻는 질문
        </Sub>
        <div className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line bg-card">
          {d.faq.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 font-semibold hover:bg-bg">
                <span aria-hidden className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${st.softText}`}>
                  Q
                </span>
                <span className="flex-1">{f.q}</span>
                <span aria-hidden className="text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="px-4 pb-4 pl-[3.25rem] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      {/* 10. 용어 */}
      <div className="rounded-lg border border-line bg-card p-4">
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

      {/* 11. 비용 · 잘 맞는 수업 · 처음 3단계 */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-gold/40 bg-gold-soft p-4">
          <Sub className="flex items-center gap-2 text-base text-gold-ink">
            <Coins aria-hidden className="h-5 w-5" /> 비용 감각
          </Sub>
          <p className="mt-2">{e.costSense}</p>
          <p className="mt-2 text-sm text-muted">추정치이며 실제 청구액은 Google 결제 페이지에서 확인하세요.</p>
        </div>
        <div className="rounded-lg border border-line bg-card p-4">
          <Sub className="text-base">이런 수업에 잘 맞아요</Sub>
          <ul className="mt-2 space-y-1.5">
            {e.bestFor.map((x) => (
              <li key={x} className="flex gap-2">
                <span aria-hidden className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${st.solid}`} />
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className={`rounded-lg border ${st.border} ${st.soft} p-4`}>
          <Sub className={`flex items-center gap-2 text-base ${st.ink}`}>
            <Sparkles aria-hidden className="h-5 w-5" /> 처음 해 볼 3단계
          </Sub>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {e.firstSteps.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </div>
      </div>

      <p className="text-sm text-muted">
        모델 이름: <code className="rounded bg-line/60 px-1">{MODEL_IDS[lab]}</code> · 공식 문서: <ExternalLink href={LAB_DOC_URL[lab]}>{meta.apiName} 가이드</ExternalLink> · 확인일{' '}
        {CHECKED_AT}
      </p>
    </section>
  );
}
