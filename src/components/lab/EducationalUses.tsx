import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Lightbulb } from 'lucide-react';
import type { LabId } from '../../config/models';
import { LABS } from '../../data/labs';
import { PEDAGOGY } from '../../data/pedagogy';
import { EDUCATION_IDEAS } from '../../data/educationIdeas';

/**
 * "이 API를 수업에서 어떻게 쓸까?" — 교육적 가치, 학습 이론 연결, 수업 단계별 활용, 수업 모형, 역할, 함정과 대응
 * 실험실·가이드·비교 페이지에서 재사용합니다.
 */
export function EducationalUses({ lab, headingLevel = 2 }: { lab: LabId; headingLevel?: 2 | 3 }) {
  const meta = LABS[lab];
  const p = PEDAGOGY[lab];
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const Sub = headingLevel === 2 ? 'h3' : 'h4';
  const ideaCount = EDUCATION_IDEAS.filter((i) => i.lab === lab).length;
  return (
    <section aria-labelledby={`edu-${lab}`} className="space-y-6">
      <div>
        <H id={`edu-${lab}`} className="flex items-center gap-2 text-2xl">
          <Lightbulb aria-hidden className={`h-6 w-6 ${meta.color.text}`} />
          {meta.apiName}, 수업에서 어떻게 쓸까요?
        </H>
        <p className={`mt-3 rounded-lg border-l-[3px] ${meta.color.border} ${meta.color.bg} p-4 text-lg font-semibold`}>{p.headline}</p>
      </div>

      <div>
        <Sub className="text-lg">교육적 가치</Sub>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {p.values.map((v) => (
            <li key={v.title} className="card p-4">
              <p className="font-bold">{v.title}</p>
              <p className="mt-1 text-[0.95rem]">{v.detail}</p>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <Sub className="text-lg">학습 이론·교수법과 연결하면</Sub>
        <dl className="mt-3 space-y-3">
          {p.theories.map((t) => (
            <div key={t.name}>
              <dt className="font-bold">{t.name}</dt>
              <dd className="mt-1">{t.link}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-sm text-muted">학습 이론 연결은 수업 설계를 돕기 위한 안내이며, 학습 효과를 보장하는 연구 결과가 아닙니다.</p>
      </div>

      <div>
        <Sub className="text-lg">수업 단계별 활용</Sub>
        <ol className="mt-3 space-y-2">
          {p.stages.map((s) => (
            <li key={s.stage} className="grid gap-1 rounded-lg bg-bg p-3 sm:grid-cols-[7rem_1fr]">
              <span className={`font-bold ${meta.color.text}`}>{s.stage}</span>
              <span>{s.idea}</span>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <Sub className="text-lg">수업 모형 예시</Sub>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {p.models.map((m) => (
            <div key={m.name} className="card p-4">
              <p className="font-bold">{m.name}</p>
              <ol className="mt-2 flex flex-wrap items-center gap-1 text-[0.95rem]" aria-label={`${m.name} 흐름`}>
                {m.flow.map((f, i) => (
                  <li key={f} className="flex items-center gap-1">
                    <span className="rounded-lg bg-bg px-2 py-1">
                      {i + 1}. {f}
                    </span>
                    {i < m.flow.length - 1 && <ArrowRight aria-hidden className="h-4 w-4 text-muted" />}
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-sm text-muted">잘 맞는 분야: {m.fit}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-4">
          <Sub className="text-lg">학생의 역할</Sub>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {p.studentRole.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <Sub className="text-lg">교수님의 역할</Sub>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {p.professorRole.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      </div>

      <div>
        <Sub className="flex items-center gap-2 text-lg">
          <AlertTriangle aria-hidden className="h-5 w-5 text-gold-ink" /> 흔한 함정과 대응
        </Sub>
        <dl className="mt-3 space-y-3">
          {p.pitfalls.map((x) => (
            <div key={x.risk} className="rounded-lg border border-line p-3">
              <dt className="font-bold">함정 · {x.risk}</dt>
              <dd className="mt-1">대응 · {x.response}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div>
        <Sub className="text-lg">학생 성찰 질문</Sub>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {p.reflection.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </div>

      <p className="flex flex-wrap gap-2">
        <Link to="/ideas" className="btn btn-secondary">
          전공별 {meta.apiName} 활용 사례 {ideaCount}개 보기 <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
        <Link to="/lesson-builder" className="btn btn-ghost">
          수업안 만들기
        </Link>
      </p>
    </section>
  );
}
