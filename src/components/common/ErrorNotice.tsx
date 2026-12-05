import { Link } from 'react-router-dom';
import type { FriendlyError } from '../../utils/errorMapper';
import { Notice } from './ui';

export function ErrorNotice({ error, onRetry, retryLabel = '다시 시도', raw }: { error: FriendlyError; onRetry?: () => void; retryLabel?: string; raw?: unknown }) {
  return (
    <Notice tone="danger" title={error.title}>
      <p>{error.help}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {onRetry && (
          <button type="button" className="btn-secondary min-h-[40px] py-1" onClick={onRetry}>
            {retryLabel}
          </button>
        )}
        {error.action && (
          <Link to={error.action.to} className="btn-secondary min-h-[40px] py-1 no-underline">
            {error.action.label}
          </Link>
        )}
      </div>
      {(error.devCode || raw !== undefined) && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer">개발자 정보</summary>
          {error.devCode && <p className="mt-1 font-mono">{error.devCode}</p>}
          {raw !== undefined && <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-card p-2 text-xs text-ink">{JSON.stringify(raw, null, 2)}</pre>}
        </details>
      )}
    </Notice>
  );
}
