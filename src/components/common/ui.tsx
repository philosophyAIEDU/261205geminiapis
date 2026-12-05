import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';

export function Card({ children, className = '', as: As = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' }) {
  return <As className={`card p-5 ${className}`}>{children}</As>;
}

export function PageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative mb-10 overflow-hidden rounded-card border border-line bg-gradient-to-br from-gold-soft via-card to-live-soft px-6 py-9 sm:px-10 sm:py-11">
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-genie/10 blur-2xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 right-1/4 h-52 w-52 rounded-full bg-translate/10 blur-2xl" />
      <div className="relative">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="text-3xl sm:text-[2.5rem] sm:leading-[1.2]">{title}</h1>
        {description && <div className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{description}</div>}
        {children}
      </div>
    </header>
  );
}

type Tone = 'info' | 'warn' | 'danger' | 'ok';
const toneStyle: Record<Tone, string> = {
  info: 'border-line border-l-live bg-card text-ink [&_svg]:text-live-ink',
  warn: 'border-line border-l-gold bg-card text-ink [&_svg]:text-gold-ink',
  danger: 'border-danger/30 border-l-danger bg-danger-soft text-ink [&_svg]:text-danger',
  ok: 'border-line border-l-ok bg-card text-ink [&_svg]:text-ok',
};
const toneIcon: Record<Tone, ReactNode> = {
  info: <Info aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />,
  warn: <AlertTriangle aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />,
  danger: <ShieldAlert aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />,
  ok: <CheckCircle2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />,
};

export function Notice({ tone = 'info', title, children, className = '' }: { tone?: Tone; title?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={`flex gap-3 rounded-lg border border-l-[3px] p-4 shadow-soft ${toneStyle[tone]} ${className}`} role={tone === 'danger' ? 'alert' : undefined}>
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

/** 페이지 안 섹션 머리말 — 작은 라벨 + 제목 + 설명 */
export function SectionHeader({ id, eyebrow, title, description, aside }: { id: string; eyebrow?: string; title: string; description?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 id={id} className="section-title">
          {title}
        </h2>
        {description && <p className="mt-2 text-muted">{description}</p>}
      </div>
      {aside}
    </div>
  );
}
