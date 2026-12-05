import { Gauge } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { LabId } from '../../config/models';
import { useSettings } from '../../contexts/SettingsContext';

/** 이 탭에서 실험실별로 보낸 실제 요청 수 / 사용자가 정한 한도 */
export function UsageBar({ lab }: { lab: LabId }) {
  const { requestCounts, limits } = useSettings();
  const used = requestCounts[lab];
  const max = limits.maxRequestsPerLab;
  const pct = Math.min(100, Math.round((used / Math.max(1, max)) * 100));
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-card px-4 py-3 text-sm">
      <Gauge aria-hidden className="h-5 w-5 text-gold-ink" />
      <span>
        이 탭에서 보낸 실제 요청: <strong>{used}</strong> / 한도 {max}
      </span>
      <div className="h-2 min-w-[120px] flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="요청 한도 사용률" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full ${pct >= 90 ? 'bg-danger' : 'bg-gold'}`} style={{ width: `${pct}%` }} />
      </div>
      <Link to="/settings" className="text-sm">
        한도 바꾸기
      </Link>
    </div>
  );
}
