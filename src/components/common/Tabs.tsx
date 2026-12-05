import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
}

/** WAI-ARIA 탭 (좌우 화살표·Home·End) */
export function Tabs({ items, value, onChange, children, label }: { items: TabItem[]; value: string; onChange: (id: string) => void; children: ReactNode; label: string }) {
  const base = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const idx = items.findIndex((t) => t.id === value);
  const onKey = (e: KeyboardEvent) => {
    let n: number;
    if (e.key === 'ArrowRight') n = (idx + 1) % items.length;
    else if (e.key === 'ArrowLeft') n = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = items.length - 1;
    else return;
    e.preventDefault();
    onChange(items[n].id);
    refs.current[n]?.focus();
  };
  return (
    <div>
      <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line" onKeyDown={onKey}>
        {items.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`${base}-tab-${t.id}`}
            aria-selected={t.id === value}
            aria-controls={`${base}-panel`}
            tabIndex={t.id === value ? 0 : -1}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-[0.95rem] font-semibold transition-colors ${t.id === value ? 'border-ink text-ink' : 'border-transparent text-muted hover:border-line hover:text-ink'}`}
            onClick={() => onChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${value}`} tabIndex={0} className="pt-6 outline-none">
        {children}
      </div>
    </div>
  );
}
