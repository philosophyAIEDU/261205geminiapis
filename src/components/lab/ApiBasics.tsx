import { ArrowDown, ArrowRight, Boxes, Coins, KeyRound, Phone, Plug, Send, ShieldCheck, Ticket, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LAB_LIST } from '../../data/labs';
import { SOURCES } from '../../config/sources';
import { MODEL_IDS } from '../../config/models';
import { ExternalLink } from '../common/ui';
import { LAB_STYLE } from './labStyle';

const RESTAURANT = [
  { who: '손님', role: '교수님', body: '이 사이트 화면에서 "이걸 해 줘"라고 고릅니다.', cls: 'bg-gold-soft text-gold-ink' },
  { who: '주문서', role: '요청(Request)', body: '이 사이트가 Google이 알아듣는 정해진 형식으로 주문서를 씁니다.', cls: 'bg-live-soft text-live-ink' },
  { who: '주문 창구', role: 'API', body: '주문서를 받아 주방에 넘기는 창구입니다. 창구마다 받는 주문이 정해져 있습니다.', cls: 'bg-genie-soft text-genie-ink' },
  { who: '음식', role: '응답(Response)', body: '주방(Google AI)이 만든 결과가 돌아와 화면에 보기 좋게 나타납니다.', cls: 'bg-translate-soft text-translate-ink' },
];

const CONCEPTS: Array<{ icon: typeof Plug; title: string; plain: string; detail: string; cls: string }> = [
  {
    icon: Plug,
    title: 'API',
    plain: '프로그램끼리 대화하는 정해진 창구',
    detail: 'Google의 AI는 Google 서버 안에 있습니다. 다른 웹사이트가 그 AI를 쓰려면 Google이 열어 둔 창구(API)에 정해진 형식으로 요청해야 합니다. 이 사이트는 교수님 대신 그 요청을 보내 줍니다.',
    cls: 'bg-live-soft text-live-ink',
  },
  {
    icon: KeyRound,
    title: 'API 키',
    plain: '교수님 명의의 출입증 겸 결제 카드',
    detail: '"누가 보낸 요청인지" 알려 주는 긴 문자열(AIza…로 시작)입니다. 사용량과 비용이 이 키의 Google 계정에 기록되므로 비밀번호처럼 지켜야 합니다.',
    cls: 'bg-gold-soft text-gold-ink',
  },
  {
    icon: Boxes,
    title: '모델',
    plain: 'AI 두뇌 하나하나의 이름',
    detail: `같은 Google AI라도 하는 일에 따라 두뇌가 다릅니다. 이 사이트는 ${Object.values(MODEL_IDS).join(', ')} 네 모델을 씁니다.`,
    cls: 'bg-genie-soft text-genie-ink',
  },
  {
    icon: Coins,
    title: '토큰',
    plain: 'AI가 쓰는 "글자 조각" — 비용 계산 단위',
    detail: 'AI는 글·소리·영상을 잘게 나눈 조각(토큰)으로 처리합니다. 가격은 보통 "100만 토큰당 얼마"로 매깁니다. 예: 과제 1건과 루브릭을 합치면 약 2,000토큰 정도입니다.',
    cls: 'bg-translate-soft text-translate-ink',
  },
  {
    icon: Ticket,
    title: '임시 토큰',
    plain: '잠깐만 쓰는 1회용 출입증',
    detail: '실시간 연결에서는 진짜 키 대신, 짧은 시간만 유효한 1회용 출입증을 브라우저에 줍니다. 혹시 새어 나가도 곧 만료되어 피해가 작습니다. (과금 단위인 "토큰"과는 다른 말입니다)',
    cls: 'bg-ok-soft text-ok',
  },
  {
    icon: Users,
    title: '무료 티어 · 유료 티어',
    plain: '결제 연결 여부에 따른 사용 등급',
    detail: '결제를 연결하지 않으면 무료 티어(사용량 제한, 입력이 제품 개선에 쓰일 수 있음), 연결하면 유료 티어(쓴 만큼 청구, 제품 개선에 쓰지 않음)입니다. Genie 4는 유료 티어에서만 됩니다.',
    cls: 'bg-danger-soft text-danger',
  },
];

function FlowBox({ children, tone = 'bg-card' }: { children: ReactNode; tone?: string }) {
  return <div className={`rounded-lg border border-line px-4 py-3 text-center text-[0.95rem] font-semibold ${tone}`}>{children}</div>;
}

function FlowArrow({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-1 text-xs text-muted" aria-hidden>
      <ArrowRight className="hidden h-5 w-5 md:block" />
      <ArrowDown className="h-5 w-5 md:hidden" />
      {label && <span className="mt-0.5 whitespace-nowrap">{label}</span>}
    </div>
  );
}

/** API가 처음인 분을 위한 기초 설명 — 비유, 핵심 개념 6가지, 두 가지 연결 방식, 이 사이트에서의 흐름 */
export function ApiBasics() {
  return (
    <div className="space-y-12">
      {/* 식당 비유 */}
      <section aria-labelledby="basics-restaurant">
        <h3 id="basics-restaurant" className="text-xl">
          식당에 비유하면 이렇습니다
        </h3>
        <p className="mt-1 text-muted">AI를 직접 만들 필요 없이, 이미 만들어진 Google AI에 "주문"만 넣으면 됩니다.</p>
        <ol className="mt-4 grid gap-3 md:grid-cols-4">
          {RESTAURANT.map((r, i) => (
            <li key={r.who} className="relative rounded-card border border-line bg-card p-5">
              <span className="text-sm font-semibold tabular-nums text-muted">{String(i + 1).padStart(2, '0')}</span>
              <p className="mt-1 text-lg font-bold">{r.who}</p>
              <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-sm font-semibold ${r.cls}`}>= {r.role}</span>
              <p className="mt-3 leading-relaxed text-muted">{r.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 rounded-lg border border-gold/40 bg-gold-soft px-4 py-3">
          <KeyRound aria-hidden className="mr-1 inline h-4 w-4 text-gold-ink" />
          그리고 <strong>API 키</strong>는 "누구 앞으로 계산할지" 알려 주는 <strong>회원 카드</strong>입니다. 그래서 다른 사람에게 빌려주면 안 됩니다.
        </p>
      </section>

      {/* 핵심 개념 6가지 */}
      <section aria-labelledby="basics-concepts">
        <h3 id="basics-concepts" className="text-xl">
          꼭 알아야 할 낱말 6가지
        </h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CONCEPTS.map((c) => (
            <li key={c.title} className="rounded-card border border-line bg-card p-5">
              <div className="flex items-center gap-3">
                <span aria-hidden className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${c.cls}`}>
                  <c.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-lg font-bold leading-tight">{c.title}</p>
                  <p className="text-sm font-medium text-muted">{c.plain}</p>
                </div>
              </div>
              <p className="mt-3 leading-relaxed">{c.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 두 가지 연결 방식 */}
      <section aria-labelledby="basics-styles">
        <h3 id="basics-styles" className="text-xl">
          AI와 연결하는 두 가지 방식
        </h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-card border border-line bg-card p-5">
            <p className="flex items-center gap-2 text-lg font-bold">
              <span aria-hidden className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-decision-soft text-decision-ink">
                <Send className="h-5 w-5" />
              </span>
              요청-응답 방식 = 문자 메시지
            </p>
            <p className="mt-2 leading-relaxed text-muted">한 번 보내고, 한 번 답을 받으면 끝입니다. 답이 올 때까지 잠깐 기다립니다.</p>
            <div className="mt-4 grid items-center gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <FlowBox>자료 + 질문</FlowBox>
              <FlowArrow label="보내기" />
              <FlowBox tone="bg-decision-soft text-decision-ink">AI가 판단</FlowBox>
              <FlowArrow label="답장" />
              <FlowBox>확률 결과</FlowBox>
            </div>
            <p className="mt-3 text-sm">
              <span className="font-semibold">이 방식의 API:</span> Gemini Decision 1
            </p>
          </div>
          <div className="rounded-card border border-line bg-card p-5">
            <p className="flex items-center gap-2 text-lg font-bold">
              <span aria-hidden className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-live-soft text-live-ink">
                <Phone className="h-5 w-5" />
              </span>
              실시간 연결 방식 = 전화 통화
            </p>
            <p className="mt-2 leading-relaxed text-muted">연결을 열어 둔 채로 소리·영상을 계속 주고받습니다. 끊을 때까지 이어지고, 최대 시간이 정해져 있습니다.</p>
            <div className="mt-4 grid items-center gap-2 md:grid-cols-[1fr_auto_1fr]">
              <FlowBox>내 목소리·키보드</FlowBox>
              <div className="flex flex-col items-center px-1 text-xs text-muted" aria-hidden>
                <span className="whitespace-nowrap">⇄ 계속 주고받기</span>
              </div>
              <FlowBox tone="bg-live-soft text-live-ink">AI 목소리·영상·자막</FlowBox>
            </div>
            <p className="mt-3 text-sm">
              <span className="font-semibold">이 방식의 API:</span> Genie 4 · Gemini 4 Live · Gemini 4 Live Translate
            </p>
          </div>
        </div>
      </section>

      {/* 이 사이트에서의 흐름 */}
      <section aria-labelledby="basics-path">
        <h3 id="basics-path" className="text-xl">
          이 사이트에서 교수님의 키는 이렇게 움직입니다
        </h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-card border border-line bg-card p-5">
            <p className="font-bold">판단(Decision 1)</p>
            <div className="mt-3 grid items-center gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <FlowBox>교수님 화면</FlowBox>
              <FlowArrow label="키+자료" />
              <FlowBox tone="bg-bg">이 사이트 서버</FlowBox>
              <FlowArrow label="전달" />
              <FlowBox tone="bg-decision-soft text-decision-ink">Google</FlowBox>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">서버는 결과를 돌려준 뒤 키를 바로 버립니다. 기록(로그)에도 남기지 않습니다.</p>
          </div>
          <div className="rounded-card border border-line bg-card p-5">
            <p className="font-bold">실시간(Genie · Live · Translate)</p>
            <div className="mt-3 grid items-center gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <FlowBox>교수님 화면</FlowBox>
              <FlowArrow label="키" />
              <FlowBox tone="bg-bg">서버: 임시 토큰 발급</FlowBox>
              <FlowArrow label="토큰만" />
              <FlowBox tone="bg-live-soft text-live-ink">화면 ⇄ Google 직접 연결</FlowBox>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">진짜 키는 토큰을 받는 데에만 쓰고, 소리·영상은 1회용 토큰으로 Google과 직접 주고받습니다.</p>
          </div>
        </div>
        <p className="mt-4 flex items-start gap-2 rounded-lg border border-ok/25 bg-ok-soft px-4 py-3">
          <ShieldCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ok" />
          <span>키는 지금 열린 탭의 메모리에만 있습니다. 브라우저 저장소·쿠키·주소창 어디에도 저장하지 않으며, 새로고침하면 사라집니다.</span>
        </p>
      </section>

      {/* 시작 4단계 */}
      <section aria-labelledby="basics-start">
        <h3 id="basics-start" className="text-xl">
          처음 시작하는 4단계
        </h3>
        <ol className="mt-4 grid gap-3 md:grid-cols-4">
          {[
            <>
              <ExternalLink href={SOURCES.apiKeyConsole}>Google AI Studio</ExternalLink>에서 API 키 만들기
            </>,
            <>
              <Link to="/settings" className="font-medium text-live-ink underline">
                API 연결 설정
              </Link>
              에 붙여 넣고 "키 확인"
            </>,
            <>먼저 예시 모드로 화면 흐름 살펴보기(비용 없음)</>,
            <>실제 모드로 바꿔 짧게(60초 안팎) 체험하기</>,
          ].map((x, i) => (
            <li key={i} className="flex gap-3 rounded-card border border-line bg-card p-4">
              <span aria-hidden className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-card">
                {i + 1}
              </span>
              <span className="leading-relaxed">{x}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 4개 API 바로가기 */}
      <section aria-labelledby="basics-four">
        <h3 id="basics-four" className="text-xl">
          이 사이트의 네 가지 API — 한 줄 요약
        </h3>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {LAB_LIST.map((l) => {
            const s = LAB_STYLE[l.id];
            return (
              <li key={l.id} className={`flex items-start gap-3 rounded-card border ${s.border} ${s.wash} p-4`}>
                <span aria-hidden className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${s.tile}`}>
                  <s.icon className="h-5 w-5" />
                </span>
                <span>
                  <span className={`block font-bold ${s.ink}`}>{l.apiName}</span>
                  <span className="block leading-relaxed">{l.explainer.oneLiner}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
