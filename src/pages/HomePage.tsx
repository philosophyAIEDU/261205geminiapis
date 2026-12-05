import { Link } from 'react-router-dom';
import { ArrowRight, Compass, KeyRound, MessagesSquare, Plug, Scale, ShieldCheck } from 'lucide-react';
import { LAB_LIST } from '../data/labs';
import { PEDAGOGY } from '../data/pedagogy';
import { PRICING } from '../config/pricing';
import { CHECKED_AT } from '../config/sources';
import { useApiKey } from '../contexts/ApiKeyContext';
import { BrandCharacter } from '../components/common/BrandCharacter';
import { ModelStatusBadge } from '../components/common/badges';
import { Term } from '../components/common/Term';

const DIRECTIONS = [
  { icon: Compass, title: '경험하는 수업', body: '읽고 듣는 데서 그치지 않고, 학생이 장소와 상황 속으로 직접 들어가 관찰하고 질문합니다.' },
  { icon: MessagesSquare, title: '대화하며 생각하는 수업', body: '정답을 주는 AI가 아니라, 질문을 던져 학생이 스스로 답을 찾도록 돕는 AI와 함께 배웁니다.' },
  { icon: Scale, title: '교수님 기준으로 돕는 평가', body: '반복적인 분류·1차 점검은 AI가 돕고, 최종 판단과 피드백은 교수님이 합니다.' },
];

export default function HomePage() {
  const { modelStatus, hasKey } = useApiKey();
  return (
    <div className="space-y-16">
      <section className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-gold-ink">PHILOSOPHY AI EDUCATION LAB</p>
          <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">
            최신 Google AI를
            <br />
            교수님의 수업으로 직접 실험해 보세요
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            가상세계 탐험, 실시간 AI 튜터, 강의 동시통역, 기준에 따른 평가 보조까지. 교수님의 Gemini API 키로 네 가지 최신 API를 안전하게 체험하고, 바로 수업 설계로 이어 가실 수
            있습니다. 키가 없어도 예시 모드로 둘러보실 수 있습니다.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/settings" className="btn-primary no-underline">
              <KeyRound aria-hidden className="h-5 w-5" /> {hasKey ? 'API 연결 확인하기' : 'API 키 연결하기'}
            </Link>
            <Link to="/guide" className="btn-secondary no-underline">
              처음이라면 이용 가이드부터
            </Link>
          </div>
        </div>
        <div className="card flex flex-col items-center gap-4 p-8 text-center">
          <BrandCharacter size={140} />
          <p className="text-lg font-semibold">AI로 성장하고, 그 성장을 나눈다.</p>
          <p className="text-muted">필로소피 AI 교육</p>
        </div>
      </section>

      <section aria-labelledby="what-api">
        <h2 id="what-api" className="text-2xl">
          시작하기 전에: API가 뭔가요?
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="card p-5">
            <Plug aria-hidden className="h-7 w-7 text-live-ink" />
            <h3 className="mt-2 text-lg">API = AI에 연결하는 "콘센트"</h3>
            <p className="mt-2">
              <Term explain="Application Programming Interface. 프로그램끼리 정해진 방식으로 요청과 응답을 주고받는 창구입니다.">API</Term>는 Google의 AI를 다른 웹사이트·앱에서 불러 쓰는
              통로입니다. 이 사이트는 교수님 대신 그 통로에 요청을 보내고, 돌아온 결과를 보기 쉽게 보여 줍니다.
            </p>
          </div>
          <div className="card p-5">
            <KeyRound aria-hidden className="h-7 w-7 text-gold-ink" />
            <h3 className="mt-2 text-lg">API 키 = 교수님 명의의 "출입증"</h3>
            <p className="mt-2">
              Google AI Studio에서 무료로 만들 수 있는 문자열입니다. 사용량과 비용이 이 키의 Google 계정으로 기록되므로, 다른 사람과 공유하지 마세요.
            </p>
          </div>
          <div className="card p-5">
            <ShieldCheck aria-hidden className="h-7 w-7 text-ok" />
            <h3 className="mt-2 text-lg">이 사이트는 키를 저장하지 않습니다</h3>
            <p className="mt-2">키는 지금 열린 탭의 메모리에만 있고, 새로고침하면 사라집니다. 실시간 연결에는 진짜 키 대신 1회용 임시 토큰을 씁니다.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="labs-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="labs-title" className="text-2xl">
            네 가지 AI 실험실
          </h2>
          <p className="text-sm text-muted">가격·무료 티어 정보는 공식 문서 기준 {CHECKED_AT} 확인</p>
        </div>
        <ul className="mt-4 grid gap-5 md:grid-cols-2">
          {LAB_LIST.map((l) => (
            <li key={l.id} className={`card flex flex-col border-t-4 p-6 ${l.color.border}`}>
              <p className={`text-sm font-semibold ${l.color.text}`}>
                {l.apiName} · {l.keyword}
              </p>
              <h3 className="mt-1 text-xl">{l.koName}</h3>
              <p className="mt-2 font-medium">{l.summary}</p>
              <p className="mt-2 text-muted">{l.explainer.oneLiner}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[0.95rem]">
                {l.uses.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className={`chip ${PRICING[l.id].freeTier ? 'border-ok/40 bg-ok-soft text-ok' : 'border-gold/60 bg-gold-soft text-gold-ink'}`}>{PRICING[l.id].freeTierNote}</span>
                <ModelStatusBadge status={modelStatus[l.id]} />
              </div>
              <Link to={l.path} className="btn-primary mt-5 self-start no-underline">
                실험실 열기 <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="edu-title">
        <h2 id="edu-title" className="text-2xl sm:text-3xl">
          수업에서는 이렇게 쓸 수 있어요
        </h2>
        <p className="mt-2 max-w-3xl text-muted">기능보다 중요한 것은 "수업에서 무엇이 달라지는가"입니다. API마다 교육적 가치, 학습 이론 연결, 수업 단계별 활용법을 정리했습니다.</p>
        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {LAB_LIST.map((l) => (
            <li key={l.id} className={`card border-l-4 ${l.color.border} p-5`}>
              <p className={`font-bold ${l.color.text}`}>{l.apiName}</p>
              <p className="mt-1">{PEDAGOGY[l.id].headline}</p>
              <p className="mt-2 text-sm text-muted">대표 수업 모형: {PEDAGOGY[l.id].models.map((m) => m.name).join(' · ')}</p>
            </li>
          ))}
        </ul>
        <Link to="/guide#pedagogy" className="btn btn-secondary mt-5">
          교육적 활용 안내 자세히 보기 <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </section>

      <section aria-labelledby="dir-title">
        <h2 id="dir-title" className="text-2xl">
          이 실험실이 지향하는 세 가지 수업
        </h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {DIRECTIONS.map((d) => (
            <li key={d.title} className="card p-5">
              <d.icon aria-hidden className="h-7 w-7 text-gold-ink" />
              <h3 className="mt-2 text-lg">{d.title}</h3>
              <p className="mt-2 text-muted">{d.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/ideas" className="btn-secondary no-underline">
            전공별 활용 사례 보기
          </Link>
          <Link to="/lesson-builder" className="btn-secondary no-underline">
            나만의 수업 설계하기
          </Link>
          <Link to="/compare" className="btn-secondary no-underline">
            네 API 한눈에 비교
          </Link>
        </div>
      </section>
    </div>
  );
}
