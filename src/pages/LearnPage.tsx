import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { Tabs } from '../components/common/Tabs';
import { ApiBasics } from '../components/lab/ApiBasics';
import { ApiExplainer } from '../components/lab/ApiExplainer';
import { LAB_STYLE } from '../components/lab/labStyle';
import { LAB_LIST, LABS } from '../data/labs';
import { PEDAGOGY } from '../data/pedagogy';
import type { LabId } from '../config/models';

const LAB_IDS = LAB_LIST.map((l) => l.id);

/** API 쉽게 배우기 — 기초 개념 + 4개 API 자세한 설명 */
export default function LearnPage() {
  const { hash } = useLocation();
  const fromHash = hash.slice(1) as LabId;
  const [tab, setTab] = useState<LabId>(LAB_IDS.includes(fromHash) ? fromHash : 'genie');
  useEffect(() => {
    if (LAB_IDS.includes(fromHash)) {
      setTab(fromHash);
      document.getElementById('apis')?.scrollIntoView();
    } else if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, fromHash]);
  const meta = LABS[tab];
  const st = LAB_STYLE[tab];

  return (
    <div className="space-y-16">
      <header className="relative overflow-hidden rounded-card border border-line bg-gradient-to-br from-live-soft via-card to-genie-soft px-6 py-10 sm:px-10 sm:py-14">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-translate/15 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 right-1/3 h-56 w-56 rounded-full bg-gold/15 blur-2xl" />
        <p className="eyebrow relative">Learn the APIs</p>
        <h1 className="relative mt-3 text-3xl sm:text-[2.5rem] sm:leading-[1.2]">API 쉽게 배우기</h1>
        <p className="relative mt-4 max-w-3xl text-lg leading-relaxed text-muted">
          "API가 뭔지도 모르겠다"는 교수님도 이 페이지만 읽으면 네 가지 Google AI를 수업에 쓸 준비가 되도록, 비유와 그림, 수업 장면, 자주 묻는 질문으로 차근차근 설명합니다.
        </p>
        <nav aria-label="이 페이지 바로가기" className="relative mt-6 flex flex-wrap gap-2">
          <a href="#basics" className="btn-secondary">
            <GraduationCap aria-hidden className="h-4 w-4" /> 1부 · API 기초
          </a>
          {LAB_LIST.map((l) => (
            <a key={l.id} href={`#${l.id}`} className={`btn border ${LAB_STYLE[l.id].border} ${LAB_STYLE[l.id].softText} hover:brightness-95`}>
              {l.apiName}
            </a>
          ))}
        </nav>
      </header>

      <section id="basics" aria-labelledby="basics-h" className="scroll-mt-24">
        <p className="eyebrow">Part 1</p>
        <h2 id="basics-h" className="section-title mt-2">
          1부 · API 기초 — 10분이면 충분합니다
        </h2>
        <p className="mt-2 max-w-3xl text-muted">전문 지식이 없어도 괜찮습니다. 식당 비유와 낱말 6가지만 알면 이 사이트를 쓰는 데 충분합니다.</p>
        <div className="mt-8">
          <ApiBasics />
        </div>
      </section>

      <section id="apis" aria-labelledby="apis-h" className="scroll-mt-24">
        <p className="eyebrow">Part 2</p>
        <h2 id="apis-h" className="section-title mt-2">
          2부 · 네 가지 API 자세히 알아보기
        </h2>
        <p className="mt-2 max-w-3xl text-muted">탭을 골라 보세요. API마다 비유, 숫자로 보는 핵심, 수업 한 장면, 실제로 오가는 내용, 흔한 오해, 자주 묻는 질문을 정리했습니다.</p>
        <div className="mt-6">
          <Tabs label="API 선택" items={LAB_LIST.map((l) => ({ id: l.id, label: l.apiName }))} value={tab} onChange={(id) => setTab(id as LabId)}>
            <div className="rounded-card border border-line bg-card p-5 shadow-soft sm:p-8">
              <ApiExplainer lab={tab} headingLevel={3} />
              <div className={`mt-8 flex flex-wrap items-center justify-between gap-4 rounded-card border ${st.border} ${st.wash} p-5`}>
                <div>
                  <p className={`font-bold ${st.ink}`}>수업에서는 어떻게 쓸까요?</p>
                  <p className="mt-1 max-w-2xl">{PEDAGOGY[tab].headline}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to={meta.path} className="btn-primary">
                    {meta.koName} 열기 <ArrowRight aria-hidden className="h-4 w-4" />
                  </Link>
                  <Link to="/guide#pedagogy" className="btn-secondary">
                    교육적 활용 안내
                  </Link>
                </div>
              </div>
            </div>
          </Tabs>
        </div>
      </section>
    </div>
  );
}
