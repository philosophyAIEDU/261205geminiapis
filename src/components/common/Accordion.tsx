import { ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

export function Accordion({
  title,
  children,
  defaultOpen = false,
  icon,
  id,
  className = '',
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  icon?: ReactNode;
  id?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const auto = useId();
  const panelId = `${id ?? auto}-panel`;
  return (
    <div className={`card overflow-hidden ${className}`} id={id}>
      <h3 className="m-0 text-base">
        <button
          type="button"
          className="flex w-full items-center gap-3 px-5 py-4 text-left font-semibold transition-colors hover:bg-bg sm:px-6"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
        >
          {icon}
          <span className="flex-1">{title}</span>
          <ChevronDown aria-hidden className={`h-5 w-5 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </h3>
      <div id={panelId} hidden={!open} className="border-t border-line px-5 py-6 sm:px-6">
        {children}
      </div>
    </div>
  );
}
