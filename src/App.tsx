import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ApiKeyProvider } from './contexts/ApiKeyContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Layout } from './components/layout/Layout';
import HomePage from './pages/HomePage';

const GenieLab = lazy(() => import('./pages/labs/GenieLabPage'));
const LiveLab = lazy(() => import('./pages/labs/LiveLabPage'));
const TranslateLab = lazy(() => import('./pages/labs/TranslateLabPage'));
const DecisionLab = lazy(() => import('./pages/labs/DecisionLabPage'));
const IdeasPage = lazy(() => import('./pages/IdeasPage'));
const LessonBuilderPage = lazy(() => import('./pages/LessonBuilderPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const GuidePage = lazy(() => import('./pages/GuidePage'));
const LearnPage = lazy(() => import('./pages/LearnPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function Loading() {
  return (
    <p role="status" className="py-20 text-center text-muted">
      불러오는 중…
    </p>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <SettingsProvider>
        <ApiKeyProvider>
          <BrowserRouter>
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<HomePage />} />
                  <Route path="lab/genie" element={<GenieLab />} />
                  <Route path="lab/live" element={<LiveLab />} />
                  <Route path="lab/translate" element={<TranslateLab />} />
                  <Route path="lab/decision" element={<DecisionLab />} />
                  <Route path="ideas" element={<IdeasPage />} />
                  <Route path="lesson-builder" element={<LessonBuilderPage />} />
                  <Route path="compare" element={<ComparePage />} />
                  <Route path="guide" element={<GuidePage />} />
                  <Route path="learn" element={<LearnPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ApiKeyProvider>
      </SettingsProvider>
    </ErrorBoundary>
  );
}
