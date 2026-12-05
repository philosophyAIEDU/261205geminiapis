import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';

export function Card({ children, className = '', as: As = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' }) {
  return <As className={`card p-5 ${className}`}>{children}</As>;
}

export function PageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-8">
      {eyebrow && <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold-ink">{eyebrow}</p>}
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      {description && <div className="mt-3 max-w-3xl text-lg text-muted">{description}</div>}
      {children}
    </header>
  );
}

type Tone = 'info' | 'warn' | 'danger' | 'ok';
const toneStyle: Record<Tone, string> = {
  info: 'border-live/40 bg-live-soft text-live-ink',
  warn: 'border-gold/60 bg-gold-soft text-gold-ink',
  danger: 'border-danger/40 bg-danger-soft text-danger',
  ok: 'border-ok/40 bg-ok-soft text-ok',
};
const toneIcon: Record<Tone, ReactNode> = {
  info: <Info aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />,
  warn: <AlertTriangle aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />,
  danger: <ShieldAlert aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />,
  ok: <CheckCircle2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />,
};

export function Notice({ tone = 'info', title, children, className = '' }: { tone?: Tone; title?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={`flex gap-3 rounded-xl border p-4 ${toneStyle[tone]} ${className}`} role={tone === 'danger' ? 'alert' : undefined}>
      {toneIcon[tone]}
      <div className="min-w-0 text-[0.95rem] leading-relaxed">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
      </div>
    </div>
  );
}

export function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`font-medium text-live-ink underline ${className}`}>
      {children}
      <span className="sr-only"> (새 창에서 열림)</span>
    </a>
  );
}

export function Field({ id, label, hint, children }: { id: string; label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
