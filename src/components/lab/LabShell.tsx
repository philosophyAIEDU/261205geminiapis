import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Lightbulb } from 'lucide-react';
import type { LabId } from '../../config/models';
import { LABS } from '../../data/labs';
import { PRICING } from '../../config/pricing';
import { CHECKED_AT } from '../../config/sources';
import { useApiKey } from '../../contexts/ApiKeyContext';
import { ModeBadge, ModelStatusBadge } from '../common/badges';
import { Accordion } from '../common/Accordion';
import { Notice } from '../common/ui';
import { ApiExplainer } from './ApiExplainer';
import { EducationalUses } from './EducationalUses';
import { ApiKeyPanel } from './ApiKeyPanel';
import { EthicsPanel } from './EthicsPanel';
import { LabIcon } from './LabIcon';
import { LAB_STYLE } from './labStyle';
import { UsageBar } from './UsageBar';

export type LabMode = 'real' | 'example';

export interface LabContext {
  mode: LabMode;
  apiKey: string | null;
}

/**
 * 모든 실험실 공통 틀
 * - 상단: API 이름 · 모드 배지 · 모델 상태
 * - 초보자 설명(ApiExplainer) — 키가 없을 때 펼친 상태
 * - 실제/예시 모드 선택(키가 없으면 예시 모드만)
 * - 하단: 윤리·개인정보 안내
 */
export function LabShell({ lab, children, extraNotice }: { lab: LabId; children: (ctx: LabContext) => ReactNode; extraNotice?: ReactNode }) {
  const meta = LABS[lab];
  const { apiKey, hasKey, modelStatus } = useApiKey();
  const [chosen, setChosen] = useState<LabMode>('real');
  const mode: LabMode = hasKey ? chosen : 'example';
  const price = PRICING[lab];
  const status = modelStatus[lab];
  const st = LAB_STYLE[lab];

  return (
    <div>
      <header className={`relative mb-8 overflow-hidden rounded-card border ${st.border} ${st.wash} px-6 py-8 sm:px-10 sm:py-10`}>
        <div aria-hidden className={`pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-20 blur-2xl ${st.solid}`} />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
          <LabIcon lab={lab} size="lg" />
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              <span className={st.ink}>{meta.apiName}</span>
              <span className="font-normal text-muted"> · {meta.keyword}</span>
            </p>
            <h1 className="mt-2 text-3xl sm:text-[2.5rem] sm:leading-[1.2]">{meta.koName}</h1>
            <p className="mt-3 max-w-3xl text-lg leading-relaxed text-muted">{meta.message}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2" aria-live="polite">
              <ModeBadge mode={mode} />
              <ModelStatusBadge status={status} />
              <span className="chip border-line bg-card text-muted">{price.freeTierNote}</span>
              <span className="chip border-line bg-card text-muted">공식 문서 확인일 {CHECKED_AT}</span>
              <Link to={`/learn#${lab}`} className="chip border-line bg-card font-semibold text-ink no-underline hover:bg-bg">
                {meta.apiName} 자세히 배우기 →
              </Link>
            </div>
          </div>
        </div>
      </header>

      <Accordion
        title={`${meta.apiName}는 어떤 API인가요? (초보자용 설명)`}
        icon={<GraduationCap aria-hidden className={`h-5 w-5 ${meta.color.text}`} />}
        defaultOpen={!hasKey}
        className="mb-6"
      >
        <ApiExplainer lab={lab} headingLevel={3} />
        <p className="mt-4">
          네 API를 한눈에 비교하려면 <Link to="/compare">API 비교</Link>, 용어 전체는 <Link to="/guide">이용 가이드</Link>를 보세요.
        </p>
      </Accordion>

      <Accordion
        title={`${meta.apiName}를 수업에서 어떻게 활용할까요? (교육적 활용 안내)`}
        icon={<Lightbulb aria-hidden className={`h-5 w-5 ${meta.color.text}`} />}
        className="mb-6"
      >
        <EducationalUses lab={lab} headingLevel={3} />
      </Accordion>

      {!hasKey && (
        <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <Notice tone="warn" title="지금은 예시 모드입니다">
            <p>API 키가 없어 실제 AI를 호출하지 않습니다. 화면의 결과는 미리 만들어 둔 예시이며 실제 AI 실행 결과가 아닙니다.</p>
            <p className="mt-1">실제로 실행하려면 오른쪽에 키를 입력하거나 <Link to="/settings">API 연결 설정</Link>으로 이동하세요.</p>
          </Notice>
          <ApiKeyPanel compact />
        </div>
      )}

      {hasKey && (
        <fieldset className="mb-6 flex flex-wrap items-center gap-4 rounded-card border border-line bg-card p-4 shadow-soft">
          <legend className="px-1 font-semibold">실행 모드</legend>
          <label className="flex items-center gap-2">
            <input type="radio" name={`mode-${lab}`} className="h-5 w-5" checked={mode === 'real'} onChange={() => setChosen('real')} />
            실제 API 연결
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name={`mode-${lab}`} className="h-5 w-5" checked={mode === 'example'} onChange={() => setChosen('example')} />
            예시 모드(비용 없음)
          </label>
          {(status === 'BILLING_REQUIRED' || status === 'PERMISSION_REQUIRED' || status === 'UNSUPPORTED') && (
            <p className="w-full text-sm text-danger">연결 확인 결과 이 키로는 {meta.apiName}를 바로 쓰기 어려울 수 있습니다. 설정 페이지의 안내를 확인하세요.</p>
          )}
        </fieldset>
      )}

      {extraNotice}

      <UsageBar lab={lab} />

      <div className="mt-6">{children({ mode, apiKey: mode === 'real' ? apiKey : null })}</div>

      <EthicsPanel lab={lab} />
    </div>
  );
}
