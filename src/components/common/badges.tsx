import { AlertTriangle, Ban, CheckCircle2, Circle, CreditCard, FlaskConical, Hourglass, Lock, Radio, ShieldCheck, ShieldQuestion } from 'lucide-react';
import type { ReactNode } from 'react';
import { MODEL_STATUS_TEXT, type ModelStatus } from '../../utils/errorMapper';
import { statusLabel, type VerifyStatus } from '../../config/capabilities';

const statusIcon: Record<ModelStatus, ReactNode> = {
  UNCHECKED: <Circle aria-hidden className="h-4 w-4" />,
  AVAILABLE: <CheckCircle2 aria-hidden className="h-4 w-4" />,
  PERMISSION_REQUIRED: <Lock aria-hidden className="h-4 w-4" />,
  BILLING_REQUIRED: <CreditCard aria-hidden className="h-4 w-4" />,
  QUOTA_EXCEEDED: <Hourglass aria-hidden className="h-4 w-4" />,
  UNSUPPORTED: <Ban aria-hidden className="h-4 w-4" />,
  ERROR: <AlertTriangle aria-hidden className="h-4 w-4" />,
};
const statusColor: Record<ModelStatus, string> = {
  UNCHECKED: 'border-line bg-card text-muted',
  AVAILABLE: 'border-ok/40 bg-ok-soft text-ok',
  PERMISSION_REQUIRED: 'border-gold/60 bg-gold-soft text-gold-ink',
  BILLING_REQUIRED: 'border-gold/60 bg-gold-soft text-gold-ink',
  QUOTA_EXCEEDED: 'border-gold/60 bg-gold-soft text-gold-ink',
  UNSUPPORTED: 'border-danger/40 bg-danger-soft text-danger',
  ERROR: 'border-danger/40 bg-danger-soft text-danger',
};

export function ModelStatusBadge({ status }: { status: ModelStatus }) {
  return (
    <span className={`chip ${statusColor[status]}`} data-status={status}>
      {statusIcon[status]}
      {MODEL_STATUS_TEXT[status]}
    </span>
  );
}

/** 실험실 모드 배지 — 실제 연결 / 예시 */
export function ModeBadge({ mode }: { mode: 'real' | 'example' }) {
  return mode === 'real' ? (
    <span className="chip border-live/50 bg-live-soft text-live-ink" data-testid="mode-badge" data-mode="real">
      <Radio aria-hidden className="h-4 w-4" /> 실제 API 연결 모드
    </span>
  ) : (
    <span className="chip border-dashed border-muted bg-card text-ink" data-testid="mode-badge" data-mode="example">
      <FlaskConical aria-hidden className="h-4 w-4" /> 예시 모드 — 실제 AI API 실행 결과가 아닙니다.
    </span>
  );
}

export function VerifyBadge({ status }: { status: VerifyStatus }) {
  const cls =
    status === 'VERIFIED' ? 'border-ok/40 bg-ok-soft text-ok' : status === 'NOT_SUPPORTED' ? 'border-line bg-bg text-muted' : 'border-gold/60 bg-gold-soft text-gold-ink';
  const Icon = status === 'VERIFIED' ? ShieldCheck : ShieldQuestion;
  return (
    <span className={`chip ${cls}`}>
      <Icon aria-hidden className="h-4 w-4" />
      {statusLabel[status]}
    </span>
  );
}

export function SiteCalcLabel() {
  return <span className="chip border-gold/60 bg-gold-soft text-xs text-gold-ink">사이트 계산값</span>;
}
