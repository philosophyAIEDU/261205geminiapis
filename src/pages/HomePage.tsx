import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Compass,
  KeyRound,
  MessagesSquare,
  Plug,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { LAB_LIST, RELEASE_SOURCE_URL } from "../data/labs";
import { PEDAGOGY } from "../data/pedagogy";
import { EDUCATION_IDEAS, MAJORS } from "../data/educationIdeas";
import { TRANSLATE_LANGUAGES } from "../config/languages";
import { PRICING } from "../config/pricing";
import { CHECKED_AT } from "../config/sources";
import { useApiKey } from "../contexts/ApiKeyContext";
import { ModelStatusBadge } from "../components/common/badges";
import { SectionHeader } from "../components/common/ui";
import { Term } from "../components/common/Term";
import { LabIcon } from "../components/lab/LabIcon";
import { LAB_STYLE } from "../components/lab/labStyle";

const DIRECTIONS = [
  {
    icon: Compass,
    title: "경험하는 수업",
    body: "읽고 듣는 데서 그치지 않고, 학생이 장소와 상황 속으로 직접 들어가 관찰하고 질문합니다.",
  },
  {
    icon: MessagesSquare,
    title: "대화하며 생각하는 수업",
    body: "정답을 주는 AI가 아니라, 질문을 던져 학생이 스스로 답을 찾도록 돕는 AI와 함께 배웁니다.",
  },
  {
    icon: Scale,
    title: "교수님 기준으로 돕는 평가",
    body: "반복적인 분류·1차 점검은 AI가 돕고, 최종 판단과 피드백은 교수님이 합니다.",
  },
];

const STATS = [
  {
    value: "4",
    label: "Google 최신 API 실험실",
    cls: "text-genie-ink",
    bar: "bg-genie",
  },
  {
    value: `${EDUCATION_IDEAS.length}`,
    label: `${MAJORS.length}개 전공 수업 아이디어`,
    cls: "text-live-ink",
    bar: "bg-live",
  },
  {
    value: `${TRANSLATE_LANGUAGES.length}`,
    label: "실시간 통역 지원 언어",
    cls: "text-translate-ink",
    bar: "bg-translate",
  },
  {
    value: "0",
    label: "서버에 저장되는 API 키",
    cls: "text-gold-ink",
    bar: "bg-gold",
  },
];

function IconTile({
  children,
  cls,
}: {
  children: React.ReactNode;
  cls: string;
}) {
  return (
    <span
      className={`inline-flex h-11 w-11 items-center justify-center rounded-lg ${cls}`}
    >
      {children}
    </span>
  );
}

export default function HomePage() {
  const { modelStatus, hasKey } = useApiKey();
  return (
    <div className="space-y-20">
      {/* Hero */}
      <section className="relative grid items-center gap-10 overflow-hidden rounded-card border border-line bg-gradient-to-br from-gold-soft via-card to-live-soft px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.25fr_1fr]">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-genie/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full bg-translate/15 blur-3xl"
        />
        <div className="relative">
          <p className="eyebrow">Philosophy AI Education Lab</p>
          <h1 className="mt-4 text-[2.25rem] leading-[1.2] sm:text-[3rem] sm:leading-[1.15]">
            최신 Google AI를
            <br />
            교수님의 수업으로
            <br className="hidden sm:block" /> 직접 실험해 보세요
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            가상세계 탐험, 실시간 AI 튜터, 강의 동시통역, 기준에 따른 평가
            보조까지. 교수님의 Gemini API 키로 네 가지 최신 API를 안전하게
            체험하고, 바로 수업 설계로 이어 가실 수 있습니다.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/settings" className="btn-primary px-5">
              <KeyRound aria-hidden className="h-4 w-4" />{" "}
              {hasKey ? "API 연결 확인하기" : "API 키 연결하기"}
            </Link>
            <Link to="/guide" className="btn-secondary px-5">
              처음이라면 이용 가이드부터
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">
            키가 없어도 예시 모드로 모든 실험실을 둘러보실 수 있습니다.
          </p>
        </div>

        <nav
          aria-label="실험실 바로가기"
          className="relative overflow-hidden rounded-card border border-line bg-card shadow-lift"
        >
          <div className="flex items-center justify-between border-b border-line bg-bg/60 px-5 py-3">
            <p className="text-sm font-semibold text-ink">AI 실험실</p>
            <p className="text-xs text-muted">공식 문서 {CHECKED_AT} 확인</p>
          </div>
          <ol className="divide-y divide-line">
            {LAB_LIST.map((l) => (
              <li key={l.id}>
                <Link
                  to={l.path}
                  className="group flex items-center gap-4 px-5 py-4 no-underline transition-colors hover:bg-bg"
                >
                  <LabIcon lab={l.id} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">
                      {l.koName}
                    </span>
                    <span
                      className={`mt-0.5 block text-sm font-medium ${LAB_STYLE[l.id].ink}`}
                    >
                      {l.apiName}
                      <span className="font-normal text-muted">
                        {" "}
                        · {l.release.label} 출시
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </section>

      {/* 숫자로 보는 실험실 */}
      <section aria-label="실험실 요약">
        <dl className="grid grid-cols-2 overflow-hidden rounded-card border border-line bg-card shadow-soft md:grid-cols-4">
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={`relative flex flex-col justify-between px-6 py-6 ${i > 0 ? "border-line md:border-l" : ""} ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t md:border-t-0" : ""}`}
            >
              <span
                aria-hidden
                className={`absolute left-6 top-0 h-[3px] w-8 rounded-b-sm ${s.bar}`}
              />
              <dt className="text-sm text-muted">{s.label}</dt>
              <dd
                className={`mt-1 text-3xl font-bold tracking-tight tabular-nums ${s.cls}`}
              >
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 출시 일정 */}
      <section aria-labelledby="release-timeline">
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line bg-gradient-to-r from-gold-soft via-card to-live-soft px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-soft text-ink">
                <CalendarDays aria-hidden className="h-5 w-5" />
              </span>
              <div>
                <h2 id="release-timeline" className="text-xl">
                  언제 나온 API인가요?
                </h2>
                <p className="text-sm text-muted">
                  네 API 모두 2026년 11~12월에 공개된 최신 API입니다.
                </p>
              </div>
            </div>
            <p className="text-xs text-muted">
              출처:{" "}
              <a
                href={RELEASE_SOURCE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Google 공식 변경 내역
                <span className="sr-only"> (새 창에서 열림)</span>
              </a>{" "}
              · {CHECKED_AT} 확인
            </p>
          </div>
          <ol className="grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
            {[...LAB_LIST]
              .sort((a, b) => a.release.date.localeCompare(b.release.date))
              .map((l, i) => (
                <li
                  key={l.id}
                  className={`relative px-6 py-6 sm:px-8 ${i > 0 ? "border-t border-line sm:border-t-0" : ""} ${i % 2 === 1 ? "sm:border-l sm:border-line" : ""} ${i >= 2 ? "sm:border-t lg:border-t-0" : ""} ${i > 0 ? "lg:border-l lg:border-line" : ""}`}
                >
                  <span
                    aria-hidden
                    className={`absolute left-6 top-0 h-[3px] w-10 rounded-b-sm sm:left-8 ${LAB_STYLE[l.id].solid}`}
                  />
                  <p className="text-sm font-semibold tabular-nums text-ink">
                    <time dateTime={l.release.date}>{l.release.label}</time>
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <LabIcon lab={l.id} size="sm" />
                    <p className={`font-semibold ${l.color.text}`}>
                      {l.apiName}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-muted">{l.release.note}</p>
                </li>
              ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="what-api">
        <SectionHeader
          id="what-api"
          eyebrow="Before you start"
          title="시작하기 전에: API가 뭔가요?"
          description="세 가지만 알면 시작할 수 있습니다. 더 자세한 설명은 'API 쉽게 배우기'에 비유와 그림으로 정리했습니다."
          aside={
            <Link to="/learn" className="btn-primary">
              API 쉽게 배우기 <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          }
        />
        <div className="grid gap-5 md:grid-cols-3">
          <div className="card p-6">
            <IconTile cls="bg-live-soft text-live-ink">
              <Plug aria-hidden className="h-5 w-5" />
            </IconTile>
            <h3 className="mt-4 text-lg">API = AI에 연결하는 "콘센트"</h3>
            <p className="mt-2 text-muted">
              <Term explain="Application Programming Interface. 프로그램끼리 정해진 방식으로 요청과 응답을 주고받는 창구입니다.">
                API
              </Term>
              는 Google의 AI를 다른 웹사이트·앱에서 불러 쓰는 통로입니다. 이
              사이트는 교수님 대신 그 통로에 요청을 보내고, 돌아온 결과를 보기
              쉽게 보여 줍니다.
            </p>
          </div>
          <div className="card p-6">
            <IconTile cls="bg-gold-soft text-gold-ink">
              <KeyRound aria-hidden className="h-5 w-5" />
            </IconTile>
            <h3 className="mt-4 text-lg">API 키 = 교수님 명의의 "출입증"</h3>
            <p className="mt-2 text-muted">
              Google AI Studio에서 무료로 만들 수 있는 문자열입니다. 사용량과
              비용이 이 키의 Google 계정으로 기록되므로, 다른 사람과 공유하지
              마세요.
            </p>
          </div>
          <div className="card p-6">
            <IconTile cls="bg-ok-soft text-ok">
              <ShieldCheck aria-hidden className="h-5 w-5" />
            </IconTile>
            <h3 className="mt-4 text-lg">이 사이트는 키를 저장하지 않습니다</h3>
            <p className="mt-2 text-muted">
              키는 지금 열린 탭의 메모리에만 있고, 새로고침하면 사라집니다.
              실시간 연결에는 진짜 키 대신 1회용 임시 토큰을 씁니다.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="labs-title">
        <SectionHeader
          id="labs-title"
          eyebrow="Labs"
          title="네 가지 AI 실험실"
          description="실험실마다 초보자용 설명, 교육적 활용 안내, 예시 모드가 함께 들어 있습니다."
          aside={
            <p className="text-sm text-muted">
              가격·무료 티어 정보: 공식 문서 기준 {CHECKED_AT} 확인
            </p>
          }
        />
        <ul className="grid gap-5 md:grid-cols-2">
          {LAB_LIST.map((l) => (
            <li key={l.id} className="card flex flex-col overflow-hidden">
              <div
                className={`flex items-start gap-4 border-b border-line ${LAB_STYLE[l.id].wash} px-7 py-6`}
              >
                <LabIcon lab={l.id} />
                <div>
                  <p className={`text-sm font-semibold ${l.color.text}`}>
                    {l.apiName}{" "}
                    <span className="font-normal text-muted">
                      · {l.keyword}
                    </span>
                  </p>
                  <h3 className="mt-1 text-xl">{l.koName}</h3>
                  <p className="mt-1 text-xs text-muted">
                    <time dateTime={l.release.date}>{l.release.label}</time>{" "}
                    출시
                  </p>
                </div>
              </div>
              <div className="flex flex-1 flex-col px-7 pb-7 pt-5">
                <p className="leading-relaxed text-muted">
                  {l.explainer.oneLiner}
                </p>
                <ul className="mt-4 space-y-2 text-[0.95rem]">
                  {l.uses.map((u) => (
                    <li key={u} className="flex gap-2">
                      <span
                        aria-hidden
                        className={`mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full ${LAB_STYLE[l.id].solid}`}
                      />
                      {u}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`chip ${PRICING[l.id].freeTier ? "border-ok/30 bg-ok-soft text-ok" : "border-gold/40 bg-gold-soft text-gold-ink"}`}
                    >
                      {PRICING[l.id].freeTierNote}
                    </span>
                    <ModelStatusBadge status={modelStatus[l.id]} />
                  </div>
                  <Link to={l.path} className="btn-secondary">
                    실험실 열기 <ArrowRight aria-hidden className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="edu-title">
        <SectionHeader
          id="edu-title"
          eyebrow="In the classroom"
          title="수업에서는 이렇게 쓸 수 있어요"
          description={
            '기능보다 중요한 것은 "수업에서 무엇이 달라지는가"입니다. API마다 교육적 가치, 학습 이론 연결, 수업 단계별 활용법을 정리했습니다.'
          }
          aside={
            <Link to="/guide#pedagogy" className="btn-secondary">
              교육적 활용 안내 자세히 보기{" "}
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          }
        />
        <ul className="grid overflow-hidden rounded-card border border-line bg-card shadow-soft md:grid-cols-2">
          {LAB_LIST.map((l, i) => (
            <li
              key={l.id}
              className={`p-7 ${i % 2 === 1 ? "md:border-l" : ""} ${i >= 1 ? "border-t" : ""} ${i === 1 ? "md:border-t-0" : ""} border-line`}
            >
              <p
                className={`flex items-center gap-2.5 font-semibold ${LAB_STYLE[l.id].ink}`}
              >
                <LabIcon lab={l.id} size="sm" />
                {l.apiName}
              </p>
              <p className="mt-3 leading-relaxed">{PEDAGOGY[l.id].headline}</p>
              <p className="mt-4 text-sm text-muted">
                <span className="font-semibold text-ink">대표 수업 모형</span> ·{" "}
                {PEDAGOGY[l.id].models.map((m) => m.name).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="dir-title"
        className="rounded-card bg-night px-6 py-12 text-night-muted sm:px-10"
      >
        <p className="eyebrow text-gold">Our approach</p>
        <h2 id="dir-title" className="section-title mt-2 text-card">
          이 실험실이 지향하는 세 가지 수업
        </h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {DIRECTIONS.map((d, i) => (
            <li key={d.title} className="border-t border-white/15 pt-5">
              <p className="flex items-center gap-2 text-sm font-semibold tabular-nums text-gold">
                <d.icon aria-hidden className="h-4 w-4" />{" "}
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-lg text-card">{d.title}</h3>
              <p className="mt-2 leading-relaxed">{d.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/ideas" className="btn bg-card text-ink hover:bg-bg">
            전공별 활용 사례 보기
          </Link>
          <Link
            to="/lesson-builder"
            className="btn border border-white/25 text-card hover:bg-white/10"
          >
            나만의 수업 설계하기
          </Link>
          <Link
            to="/compare"
            className="btn border border-white/25 text-card hover:bg-white/10"
          >
            네 API 한눈에 비교
          </Link>
        </div>
      </section>
    </div>
  );
}
