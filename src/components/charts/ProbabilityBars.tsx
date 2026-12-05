import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface ProbRow {
  label: string;
  /** percent: 0~1, count: 개수 */
  value: number;
  /** 가장 높은 항목 — 텍스트("가장 높음")로도 표시해 색에만 의존하지 않음 */
  top?: boolean;
}

const BAR = '#4A7FB5';
const BAR_TOP = '#2B5A88';
const GRID = '#E4E1D8';
const INK = '#253247';

/** 보기·수준별 확률 — 긴 한글 설명도 잘리지 않도록 "설명 줄 + 막대" 구조 */
export function ProbabilityBars({ rows, title }: { rows: ProbRow[]; title: string }) {
  return (
    <figure className="m-0">
      <figcaption className="sr-only">{title}</figcaption>
      <ul className="space-y-2">
        {rows.map((r) => {
          const p = Math.round(r.value * 1000) / 10;
          return (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className={r.top ? 'font-semibold' : ''}>
                  {r.label}
                  {r.top && <span className="ml-1 rounded bg-live-soft px-1 text-xs text-live-ink">가장 높음</span>}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{p}%</span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-r bg-bg" role="img" aria-label={`${r.label} ${p}%`}>
                <div className="h-full rounded-r" style={{ width: `${Math.max(p, 0.5)}%`, background: r.top ? BAR_TOP : BAR }} />
              </div>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

/** CSV 결과 분포(개수) — 막대 축에는 짧은 기호, 전체 이름은 아래 범례 표에 */
export function DistributionChart({ rows, title }: { rows: Array<{ code: string; label: string; count: number }>; title: string }) {
  const total = rows.reduce((a, r) => a + r.count, 0);
  return (
    <figure className="m-0">
      <figcaption className="mb-2 font-semibold">{title}</figcaption>
      <div style={{ height: 220 }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 20, right: 8, bottom: 4, left: 0 }} barCategoryGap="30%">
            <CartesianGrid vertical={false} stroke={GRID} strokeWidth={1} />
            <XAxis dataKey="code" tick={{ fill: INK, fontSize: 13 }} tickLine={false} axisLine={{ stroke: GRID }} />
            <YAxis allowDecimals={false} tick={{ fill: INK, fontSize: 12 }} tickLine={false} axisLine={false} width={32} />
            <Tooltip cursor={{ fill: '#F1EFE9' }} formatter={(v) => [`${v}건`, '개수']} labelFormatter={(code) => rows.find((r) => r.code === code)?.label ?? String(code)} />
            <Bar dataKey="count" fill={BAR} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false}>
              <LabelList dataKey="count" position="top" style={{ fill: INK, fontSize: 13, fontWeight: 600 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="mt-2 w-full text-left text-sm">
        <caption className="sr-only">{title} 표</caption>
        <thead>
          <tr>
            <th className="py-1 pr-2">기호</th>
            <th className="py-1 pr-2">항목</th>
            <th className="py-1">개수</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.code} className="border-t border-line">
              <td className="py-1 pr-2 font-mono">{r.code}</td>
              <td className="py-1 pr-2">{r.label}</td>
              <td className="py-1 tabular-nums">
                {r.count}건{total > 0 && <span className="text-muted"> ({Math.round((r.count / total) * 100)}%)</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
