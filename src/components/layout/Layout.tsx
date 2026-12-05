import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { ErrorBoundary } from '../common/ErrorBoundary';

export function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // 해시(#항목)가 있으면 페이지가 직접 해당 위치로 이동하므로 맨 위로 올리지 않음
    if (!hash) window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 outline-none sm:px-6 sm:py-12">
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
