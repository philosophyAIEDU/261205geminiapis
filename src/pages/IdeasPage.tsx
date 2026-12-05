import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Search } from 'lucide-react';
import { PageHeader, Notice } from '../components/common/ui';
import { EDUCATION_IDEAS, MAJORS, type EducationIdea } from '../data/educationIdeas';
import { LABS } from '../data/labs';
import type { LabId } from '../config/models';

const LAB_ORDER: LabId[] = ['genie', 'live', 'translate', 'decision'];

function IdeaCard({ idea }: { idea: EducationIdea }) {
  const lab = LABS[idea.lab];
  return (
    <article className={`card flex flex-col border-t-4 ${lab.color.border} p-5`} aria-labelledby={`idea-${idea.id}`}>
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className={`chip ${lab.color.bg} ${lab.color.text}`}>{lab.apiName}</span>
        <span className="text-muted">{idea.major}</span>
      </p>
      <h3 id={`idea-${idea.id}`} className="mt-3 text-lg">
        {idea.title}
      </h3>
      <p className="mt-2 text-muted">{idea.summary}</p>
      <h4 className="mt-4 text-sm font-bold">수업 흐름</h4>
      <ol className="mt-1 list-decimal space-y-1 pl-5 text-[0.95rem]">
        {idea.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <dl className="mt-4 space-y-1 text-[0.95rem]">
        <div>
          <dt className="inline font-bold">기대 효과 · </dt>
          <dd className="inline">{idea.outcome}</dd>
        </div>
        <div>
          <dt className="inline font-bold text-gold-ink">주의 · </dt>
          <dd className="inline">{idea.caution}</dd>
        </div>
      </dl>
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {/* 🔴 프리셋은 URL 쿼리가 아닌 Router state 로 전달 */}
        <Link to={lab.path} state={idea.preset} className="btn btn-primary">
          실험실에서 열기 <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
        <Link to="/lesson-builder" state={{ ideaId: idea.id }} className="btn btn-secondary">
          <ClipboardList aria-hidden className="h-4 w-4" /> 수업안 만들기
        </Link>
      </div>
    </article>
  );
}

export default function IdeasPage() {
  const id = useId();
  const [major, setMajor] = useState('');
  const [lab, setLab] = useState<LabId | ''>('');
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return EDUCATION_IDEAS.filter(
      (i) =>
        (!major || i.major === major) &&
        (!lab || i.lab === lab) &&
        (!k || [i.title, i.summary, i.major, ...i.steps].some((t) => t.toLowerCase().includes(k))),
    );
  }, [major, lab, q]);

  return (
    <div>
      <PageHeader
        eyebrow="Ideas"
        title="전공별 활용 사례"
        description={`${MAJORS.length}개 전공 × 4개 API, 모두 ${EDUCATION_IDEAS.length}개의 수업 아이디어입니다. 마음에 드는 카드를 골라 실험실에서 바로 열거나, 수업안으로 만들어 보세요.`}
      />
      <Notice tone="warn" className="mb-6">
        모든 사례는 <strong>가상의 수업 아이디어</strong>입니다. 실제 학생 정보·실제 환자 정보는 넣지 마시고, 간호·보건 사례는 가상 자료로만 연습하세요. AI 결과는 교수님의 판단을 돕는 참고 자료입니다.
      </Notice>

      <form className="card mb-6 grid gap-4 p-5 md:grid-cols-3" role="search" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="label" htmlFor={`${id}-major`}>
            전공
          </label>
          <select id={`${id}-major`} className="input" value={major} onChange={(e) => setMajor(e.target.value)}>
            <option value="">전체 전공</option>
            {MAJORS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={`${id}-lab`}>
            API
          </label>
          <select id={`${id}-lab`} className="input" value={lab} onChange={(e) => setLab(e.target.value as LabId | '')}>
            <option value="">전체 API</option>
            {LAB_ORDER.map((l) => (
              <option key={l} value={l}>
                {LABS[l].apiName} — {LABS[l].koName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={`${id}-q`}>
            검색
          </label>
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input id={`${id}-q`} className="input pl-9" placeholder="예: 토론, CSV, 발표" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
      </form>

      <p className="mb-4 font-semibold" role="status" aria-live="polite">
        {list.length}개의 아이디어
      </p>
      {list.length === 0 ? (
        <Notice tone="info">조건에 맞는 아이디어가 없습니다. 필터를 바꿔 보세요.</Notice>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((i) => (
            <IdeaCard key={i.id} idea={i} />
          ))}
        </div>
      )}
    </div>
  );
}
