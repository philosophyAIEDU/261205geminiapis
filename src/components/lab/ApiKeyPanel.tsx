import { useId, useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, RefreshCw, Trash2 } from 'lucide-react';
import { useApiKey } from '../../contexts/ApiKeyContext';
import { LAB_LIST } from '../../data/labs';
import { SOURCES } from '../../config/sources';
import { ModelStatusBadge } from '../common/badges';
import { ErrorNotice } from '../common/ErrorNotice';
import { ExternalLink, Notice } from '../common/ui';

/** API 키 입력 패널 — 키는 React 메모리에만 보관합니다. */
export function ApiKeyPanel({ compact = false }: { compact?: boolean }) {
  const { hasKey, setApiKey, clearApiKey, checkConnection, checking, modelStatus, checkError, checkedAt } = useApiKey();
  const [draft, setDraft] = useState('');
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const id = useId();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const r = setApiKey(draft);
    if (!r.ok) {
      setMsg(r.message);
      return;
    }
    setDraft('');
    setShow(false);
    setMsg('키를 이 탭의 메모리에 넣었습니다. "연결 확인"으로 모델 사용 가능 여부를 확인해 보세요.');
  };

  return (
    <div className="card space-y-4 p-5" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="flex items-center gap-2 text-xl">
        <KeyRound aria-hidden className="h-5 w-5 text-gold-ink" /> Gemini API 키
      </h2>

      {!hasKey ? (
        <form onSubmit={onSubmit} className="space-y-3" autoComplete="off">
          <label htmlFor={`${id}-key`} className="label">
            API 키 붙여넣기
          </label>
          <div className="flex gap-2">
            <input
              id={`${id}-key`}
              name="gemini-key-not-saved"
              type={show ? 'text' : 'password'}
              className="input flex-1 font-mono"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setMsg(null);
              }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-describedby={`${id}-hint`}
              data-1p-ignore
              data-lpignore="true"
            />
            <button type="button" className="btn-secondary px-3" onClick={() => setShow((s) => !s)} aria-label={show ? '키 숨기기' : '키 보기'} aria-pressed={show}>
              {show ? <EyeOff aria-hidden className="h-5 w-5" /> : <Eye aria-hidden className="h-5 w-5" />}
            </button>
          </div>
          <p id={`${id}-hint`} className="text-sm text-muted">
            키가 없으신가요? <ExternalLink href={SOURCES.apiKeyConsole}>Google AI Studio에서 API 키 만들기</ExternalLink>
          </p>
          <button type="submit" className="btn-primary" disabled={!draft.trim()}>
            키 사용하기
          </button>
        </form>
      ) : (
        <div className="space-y-3">
          <p className="font-medium text-ok">키가 입력되어 있습니다(화면에 다시 표시하지 않습니다).</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => void checkConnection()} disabled={checking}>
              <RefreshCw aria-hidden className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
              {checking ? '확인 중…' : '연결 확인'}
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                clearApiKey();
                setMsg('키를 메모리에서 지웠습니다.');
              }}
            >
              <Trash2 aria-hidden className="h-4 w-4" /> 키 삭제
            </button>
          </div>
          {!compact && (
            <div>
              <p className="text-sm text-muted">연결 확인은 모델 정보 조회(무료 요청)만 하며, AI를 실행하지 않습니다.</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2" aria-live="polite">
                {LAB_LIST.map((l) => (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-2">
                    <span className="font-medium">{l.apiName}</span>
                    <ModelStatusBadge status={modelStatus[l.id]} />
                  </li>
                ))}
              </ul>
              {checkedAt && <p className="mt-1 text-sm text-muted">확인 시각: {checkedAt.toLocaleTimeString('ko-KR')}</p>}
            </div>
          )}
          {checkError && <ErrorNotice error={checkError} />}
        </div>
      )}

      {msg && (
        <p role="status" className="text-sm">
          {msg}
        </p>
      )}

      <Notice tone="info" title="입력한 키는 어디로 가나요?">
        <ul className="list-disc space-y-1 pl-5">
          <li>이 브라우저 탭의 메모리에만 있습니다. 새로고침하거나 탭을 닫으면 사라집니다.</li>
          <li>로컬 저장소·쿠키·주소창에 저장하지 않습니다.</li>
          <li>실행할 때만 이 사이트 서버를 거쳐 Google로 전달되며, 서버는 응답 후 키를 버리고 기록하지 않습니다.</li>
          <li>실시간 실험실의 브라우저 연결에는 진짜 키 대신 짧게 쓰고 사라지는 1회용 토큰을 사용합니다.</li>
          <li>공용 PC에서는 사용 후 "키 삭제"를 누르고 탭을 닫아 주세요.</li>
        </ul>
      </Notice>
    </div>
  );
}
