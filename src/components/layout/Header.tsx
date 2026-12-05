import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Type, X } from 'lucide-react';
import { BrandCharacter } from '../common/BrandCharacter';
import { LAB_LIST } from '../../data/labs';
import { useApiKey } from '../../contexts/ApiKeyContext';
import { useSettings } from '../../contexts/SettingsContext';

const MAIN_LINKS = [
  { to: '/learn', label: 'API 쉽게 배우기' },
  { to: '/ideas', label: '활용 사례' },
  { to: '/lesson-builder', label: '수업 설계' },
  { to: '/compare', label: 'API 비교' },
  { to: '/guide', label: '이용 가이드' },
];

const navCls = ({ isActive }: { isActive: boolean }) =>
  `relative whitespace-nowrap rounded-md px-3 py-2 text-[0.95rem] font-medium no-underline transition-colors hover:bg-bg hover:text-ink ${
    isActive ? 'text-ink after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[2px] after:bg-gold after:content-[""]' : 'text-muted'
  }`;
const mobileNavCls = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-md px-3 py-2.5 font-medium no-underline hover:bg-bg ${isActive ? 'bg-bg text-ink' : 'text-muted'}`;

function LabsDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector<HTMLButtonElement>('button')?.focus();
      }
    };
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="flex items-center gap-1 whitespace-nowrap rounded-md px-3 py-2 text-[0.95rem] font-medium text-muted hover:bg-bg hover:text-ink"
        aria-expanded={open}
        aria-controls="labs-menu"
        onClick={() => setOpen((o) => !o)}
      >
        AI 실험실 <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul id="labs-menu" className="absolute left-0 top-full z-50 mt-3 w-[22rem] rounded-card border border-line bg-card p-2 shadow-lift">
          {LAB_LIST.map((l) => (
            <li key={l.id}>
              <Link to={l.path} className="flex items-start gap-3 rounded-md px-3 py-2.5 no-underline hover:bg-bg">
                <span aria-hidden className={`mt-2 h-2 w-2 shrink-0 rounded-full ${l.color.solid}`} />
                <span>
                  <span className="block font-semibold text-ink">{l.koName}</span>
                  <span className="block text-sm text-muted">{l.apiName}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const el = ref.current;
    const items = () => Array.from(el?.querySelectorAll<HTMLElement>('a, button') ?? []);
    items()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const f = items();
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] bg-ink/40 xl:hidden" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} id="mobile-menu" role="dialog" aria-modal="true" aria-label="전체 메뉴" className="ml-auto h-full w-[86%] max-w-sm overflow-y-auto bg-card p-5 shadow-lift">
        <div className="mb-4 flex items-center justify-between">
          <span className="font-bold">메뉴</span>
          <button type="button" className="btn-ghost px-2" onClick={onClose} aria-label="메뉴 닫기">
            <X aria-hidden className="h-6 w-6" />
          </button>
        </div>
        <nav aria-label="모바일 메뉴" className="flex flex-col gap-1">
          <NavLink to="/" end className={mobileNavCls} onClick={onClose}>
            홈
          </NavLink>
          <p className="mt-2 px-3 text-sm font-semibold text-muted">AI 실험실</p>
          {LAB_LIST.map((l) => (
            <NavLink key={l.id} to={l.path} className={mobileNavCls} onClick={onClose}>
              {l.koName}
            </NavLink>
          ))}
          <hr className="my-2 border-line" />
          {MAIN_LINKS.map((m) => (
            <NavLink key={m.to} to={m.to} className={mobileNavCls} onClick={onClose}>
              {m.label}
            </NavLink>
          ))}
          <NavLink to="/settings" className={mobileNavCls} onClick={onClose}>
            API 연결 설정
          </NavLink>
        </nav>
      </div>
    </div>
  );
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { hasKey } = useApiKey();
  const { largeText, setLargeText } = useSettings();
  const loc = useLocation();
  useEffect(() => setMobileOpen(false), [loc.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div aria-hidden className="flex h-1">
        <span className="flex-1 bg-genie" />
        <span className="flex-1 bg-live" />
        <span className="flex-1 bg-translate" />
        <span className="flex-1 bg-gold" />
      </div>
      <a href="#main" className="skip-link">
        본문으로 건너뛰기
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 no-underline">
          <BrandCharacter size={34} />
          <span className="whitespace-nowrap leading-tight">
            <span className="block text-[0.95rem] font-bold tracking-tight text-ink">필로소피 AI 교육 LAB</span>
            <span className="hidden text-[0.7rem] uppercase tracking-[0.12em] text-muted sm:block">Philosophy AI Education Lab</span>
          </span>
        </Link>
        <span aria-hidden className="mx-2 hidden h-6 w-px bg-line xl:block" />
        <nav aria-label="주 메뉴" className="hidden items-center gap-0.5 xl:flex">
          <NavLink to="/" end className={navCls}>
            홈
          </NavLink>
          <LabsDropdown />
          {MAIN_LINKS.map((m) => (
            <NavLink key={m.to} to={m.to} className={navCls}>
              {m.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            className="btn-ghost whitespace-nowrap px-2"
            aria-pressed={largeText}
            onClick={() => setLargeText(!largeText)}
            title="프로젝터용 큰 글자 모드"
            aria-label="큰 글자 모드"
          >
            <Type aria-hidden className="h-5 w-5" />
            <span className="hidden 2xl:inline">큰 글자</span>
          </button>
          <NavLink to="/settings" className="btn-secondary hidden min-h-[40px] whitespace-nowrap py-1.5 sm:inline-flex">
            <span aria-hidden className={`h-2 w-2 rounded-full ${hasKey ? 'bg-ok' : 'bg-[#9aa3b1]'}`} />
            API 연결 설정
            <span className="text-sm font-medium text-muted">· {hasKey ? '키 입력됨' : '키 없음'}</span>
          </NavLink>
          <button
            type="button"
            className="btn-ghost px-2 xl:hidden"
            aria-label="메뉴 열기"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu aria-hidden className="h-6 w-6" />
          </button>
        </div>
      </div>
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
