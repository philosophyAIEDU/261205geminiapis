import { useId, useState, useRef, useEffect, type ReactNode } from 'react';

/**
 * 전문용어 + 쉬운 설명 툴팁. 마우스·키보드(포커스)·터치(탭) 모두 지원, Esc 로 닫기.
 */
export function Term({ children, explain }: { children: ReactNode; explain: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <span ref={ref} className="relative inline-block">
      <button
        type="button"
        className="cursor-help border-b-2 border-dotted border-gold font-semibold text-ink"
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        {children}
      </button>
      {open && (
        <span
          role="tooltip"
          id={id}
          className="absolute left-0 top-full z-50 mt-2 block w-64 max-w-[80vw] rounded-lg bg-ink p-3 text-sm font-normal leading-relaxed text-card shadow-lift"
        >
          {explain}
        </span>
      )}
    </span>
  );
}
