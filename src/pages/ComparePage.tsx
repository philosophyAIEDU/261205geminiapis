import { Link } from 'react-router-dom';
import { ArrowRight, Check, Minus } from 'lucide-react';
import { PageHeader, Notice, ExternalLink } from '../components/common/ui';
import { Accordion } from '../components/common/Accordion';
import { Term } from '../components/common/Term';
import { ApiExplainer, LAB_DOC_URL } from '../components/lab/ApiExplainer';
import { EducationalUses } from '../components/lab/EducationalUses';
import { PEDAGOGY } from '../data/pedagogy';
import { LABS } from '../data/labs';
import { PRICING } from '../config/pricing';
import { CHECKED_AT, SOURCES } from '../config/sources';
import type { LabId } from '../config/models';

const ORDER: LabId[] = ['genie', 'live', 'translate', 'decision'];

/** 비교표 행 — 모두 공식 문서(2026-12-05 확인) 기준. 실험실별 상세 근거는 config/capabilities.ts */
const ROWS: Array<{ label: string; hint?: string; values: Record<LabId, string | boolean> }> = [
  {
    label: '한마디로',
    values: { genie: '글로 설명한 세계를 걸어 다니는 실시간 영상', live: '말로 대화하는 실시간 AI 선생님', translate: '말하면 바로 통역해 주는 동시통역사', decision: '정해 둔 기준으로 판단해 주는 채점·분류 도우미' },
  },
  {
    label: '방식',
    hint: '실시간: 연결을 유지하며 주고받음 / 요청-응답: 한 번 보내고 한 번 받음',
    values: { genie: '실시간 스트리밍(최대 120초)', live: '실시간 대화(오디오 약 10분, 영상 포함 약 2분)', translate: '실시간 통역(한 방향씩)', decision: '요청-응답(1건씩)' },
  },
  {
    label: '넣는 것',
    values: { genie: '세계 설명 글, 시작 사진 1장, 키보드 이동', live: '음성, 글, 카메라·화면(초당 1장)', translate: '음성만', decision: '글·이미지·PDF·음성·영상 + 판단 질문' },
  },
  {
    label: '나오는 것',
    values: { genie: '영상(1280×720)과 소리', live: '음성 답변과 자막', translate: '번역 음성과 원문·번역 자막', decision: '선택지별 확률과 신뢰도(설명 글 없음)' },
  },
  { label: '마이크 사용', values: { genie: false, live: true, translate: true, decision: false } },
  { label: '카메라·화면 공유', values: { genie: false, live: true, translate: false, decision: false } },
  { label: '역할·말투 지정(시스템 지시문)', values: { genie: false, live: true, translate: '설정 시에만(시작 전)', decision: false } },
  { label: '무료 티어', values: { genie: false, live: true, translate: true, decision: true } },
  {
    label: '비용 감각(유료 티어)',
    hint: '공식 단가로 계산한 추정치입니다. 실제 청구액은 Google 결제 페이지에서 확인하세요.',
    values: { genie: PRICING.genie.effectiveRate ?? '-', live: PRICING.live.effectiveRate ?? '-', translate: PRICING.translate.effectiveRate ?? '-', decision: PRICING.decision.effectiveRate ?? '-' },
  },
];

function Cell({ v }: { v: string | boolean }) {
  if (v === true)
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-ok">
        <Check aria-hidden className="h-5 w-5" /> 가능
      </span>
    );
  if (v === false)
    return (
      <span className="inline-flex items-center gap-1 text-muted">
        <Minus aria-hidden className="h-5 w-5" /> 불가
      </span>
    );
  return <>{v}</>;
}

/** 입력 → API → 출력 흐름 그림(텍스트 기반이라 스크린리더도 같은 내용을 읽음) */
function Flow({ lab }: { lab: LabId }) {
  const m = LABS[lab];
  return (
    <div className={`card lab-marker ${m.color.marker} p-5`}>
      <h3 className="text-lg">
        {m.apiName} <span className="text-base font-normal text-muted">· {m.koName}</span>
      </h3>
      <ol className="mt-4 grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr]" aria-label={`${m.apiName} 흐름: 입력, API, 출력`}>
        <li className="rounded-lg bg-bg p-3 text-sm">
          <span className="mb-1 block font-bold">① 넣는 것</span>
          {m.explainer.inputs.slice(0, 3).join(' · ')}
        </li>
        <li aria-hidden className="text-center text-muted">
          <ArrowRight className="mx-auto h-5 w-5 rotate-90 sm:rotate-0" />
        </li>
        <li className={`rounded-lg p-3 text-center text-sm font-bold ${m.color.bg} ${m.color.text}`}>② {m.apiName}</li>
        <li aria-hidden className="text-center text-muted">
          <ArrowRight className="mx-auto h-5 w-5 rotate-90 sm:rotate-0" />
        </li>
        <li className="rounded-lg bg-bg p-3 text-sm">
          <span className="mb-1 block font-bold">③ 나오는 것</span>
          {m.explainer.outputs.join(' · ')}
        </li>
      </ol>
      <Link to={m.path} className="btn btn-secondary mt-4">
        {m.koName} 열기 <ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default function ComparePage() {
  return (
    <div className="space-y-12">
      <PageHeader
        eyebrow="Compare"
        title="4가지 API 한눈에 비교"
        description="어떤 수업에 어떤 API가 맞는지, 무엇을 넣고 무엇을 받는지, 비용은 어느 정도인지 비교해 보세요."
      />

      <section aria-labelledby="pick">
        <h2 id="pick" className="text-2xl">
          어떤 API를 고를까요?
        </h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            ['학생이 장소를 직접 "체험"하게 하고 싶다', 'genie'],
            ['학생이 AI와 말로 묻고 답하며 생각을 키우게 하고 싶다', 'live'],
            ['다른 언어를 쓰는 사람과 말이 통하게 하고 싶다', 'translate'],
            ['많은 과제·응답을 같은 기준으로 빠르게 1차 분류하고 싶다', 'decision'],
          ].map(([need, lab]) => {
            const m = LABS[lab as LabId];
            return (
              <li key={lab} className="card flex items-center gap-3 p-4">
                <span className="flex-1">{need}</span>
                <Link to={m.path} className={`chip ${m.color.bg} ${m.color.text} min-h-[44px] px-3`}>
                  → {m.apiName}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="flow">
        <h2 id="flow" className="text-2xl">
          무엇을 넣으면 무엇이 나오나요?
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {ORDER.map((l) => (
            <Flow key={l} lab={l} />
          ))}
        </div>
      </section>

      <section aria-labelledby="table">
        <h2 id="table" className="text-2xl">
          자세한 비교표
        </h2>
        <p className="mt-2 text-muted">
          출처: Google AI Studio 공식 문서·<ExternalLink href={SOURCES.pricing}>가격 페이지</ExternalLink> ({CHECKED_AT} 확인). <Term explain="Google 계정에 결제 수단을 연결하지 않은 상태로 쓰는 무료 사용 구간입니다. 무료 티어 데이터는 Google 제품 개선에 쓰일 수 있습니다.">무료 티어</Term>
          와 <Term explain="결제를 연결한 상태입니다. 유료 티어 데이터는 제품 개선에 쓰이지 않습니다.">유료 티어</Term>의 차이도 확인하세요.
        </p>

        {/* 넓은 화면: 표 */}
        <div className="mt-4 hidden overflow-x-auto md:block" tabIndex={0} role="region" aria-label="API 비교표(좌우로 스크롤 가능)">
          <table className="w-full min-w-[760px] border-collapse text-left text-[0.95rem]">
            <caption className="sr-only">Genie 4, Gemini 4 Live, Gemini 4 Live Translate, Gemini Decision 1 비교</caption>
            <thead>
              <tr>
                <th scope="col" className="w-44 border-b-2 border-line p-3">
                  항목
                </th>
                {ORDER.map((l) => (
                  <th key={l} scope="col" className={`border-b-2 p-3 ${LABS[l].color.border} ${LABS[l].color.text}`}>
                    {LABS[l].apiName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.label} className="align-top">
                  <th scope="row" className="border-b border-line p-3 font-semibold">
                    {r.label}
                    {r.hint && <span className="mt-1 block text-xs font-normal text-muted">{r.hint}</span>}
                  </th>
                  {ORDER.map((l) => (
                    <td key={l} className="border-b border-line p-3">
                      <Cell v={r.values[l]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 좁은 화면: 카드 */}
        <div className="mt-4 space-y-4 md:hidden">
          {ORDER.map((l) => (
            <article key={l} className={`card lab-marker ${LABS[l].color.marker} p-4`} aria-labelledby={`m-${l}`}>
              <h3 id={`m-${l}`} className={`text-lg ${LABS[l].color.text}`}>
                {LABS[l].apiName}
              </h3>
              <dl className="mt-3 space-y-2">
                {ROWS.map((r) => (
                  <div key={r.label}>
                    <dt className="text-sm font-bold">{r.label}</dt>
                    <dd>
                      <Cell v={r.values[l]} />
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
        <Notice tone="warn" className="mt-4">
          비용은 공식 단가로 계산한 <strong>추정치</strong>이며 실제 청구액이 아닙니다. 실제 청구액은 Google AI Studio / Cloud 결제 페이지에서 확인해 주세요.
        </Notice>
      </section>

      <section aria-labelledby="edu" className="space-y-4">
        <h2 id="edu" className="text-2xl">
          교육적 활용 비교
        </h2>
        <p className="text-muted">같은 수업 단계라도 API마다 맡는 역할이 다릅니다. 각 API가 수업에 더해 주는 것과 연결되는 학습 이론을 비교해 보세요.</p>
        <div className="grid gap-4 lg:grid-cols-2">
          {ORDER.map((l) => (
            <article key={l} className={`card lab-marker ${LABS[l].color.marker} p-5`} aria-labelledby={`edu-c-${l}`}>
              <h3 id={`edu-c-${l}`} className={`text-lg ${LABS[l].color.text}`}>
                {LABS[l].apiName}
              </h3>
              <p className="mt-2">{PEDAGOGY[l].headline}</p>
              <p className="mt-3 text-sm font-bold">연결되는 학습 이론</p>
              <p className="text-[0.95rem]">{PEDAGOGY[l].theories.map((t) => t.name).join(' · ')}</p>
              <p className="mt-3 text-sm font-bold">대표 수업 모형</p>
              <p className="text-[0.95rem]">{PEDAGOGY[l].models.map((m) => m.name).join(' · ')}</p>
              <p className="mt-3 text-sm font-bold">학생은</p>
              <p className="text-[0.95rem]">{PEDAGOGY[l].studentRole.map((r) => r.split(':')[0]).join(' · ')}</p>
            </article>
          ))}
        </div>
        {ORDER.map((l) => (
          <Accordion key={l} title={`${LABS[l].apiName} 교육적 활용 자세히 보기`}>
            <EducationalUses lab={l} headingLevel={3} />
          </Accordion>
        ))}
      </section>

      <section aria-labelledby="deep" className="space-y-3">
        <h2 id="deep" className="text-2xl">
          처음이신가요? API별 쉬운 설명
        </h2>
        <p className="text-muted">각 항목을 열면 비유·할 수 있는 것과 없는 것·이 사이트에서 실제로 일어나는 일·용어를 차례로 설명합니다.</p>
        {ORDER.map((l) => (
          <Accordion key={l} title={`${LABS[l].apiName} — ${LABS[l].explainer.oneLiner}`}>
            <ApiExplainer lab={l} headingLevel={3} />
            <p className="mt-4 text-sm">
              공식 문서: <ExternalLink href={LAB_DOC_URL[l]}>{LAB_DOC_URL[l]}</ExternalLink>
            </p>
          </Accordion>
        ))}
      </section>
    </div>
  );
}
