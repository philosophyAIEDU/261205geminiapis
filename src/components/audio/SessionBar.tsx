import { Mic, MicOff, Plus, Square, Volume2 } from 'lucide-react';
import type { SessionStatus } from '../../hooks/useRealtimeSession';

const STATUS_TEXT: Record<SessionStatus, string> = {
  idle: '대기 중',
  token: '임시 토큰 발급 중…',
  connecting: 'Google에 연결 중…',
  live: '연결됨 — 말씀하세요',
  ended: '세션 종료됨',
  error: '오류로 중단됨',
};

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;

export function SessionBar({
  status,
  remaining,
  level,
  aiSpeaking,
  muted,
  canExtend,
  onStop,
  onExtend,
  onMute,
  onVolume,
}: {
  status: SessionStatus;
  remaining: number;
  level: number;
  aiSpeaking: boolean;
  muted: boolean;
  canExtend: boolean;
  onStop: () => void;
  onExtend: () => void;
  onMute: (m: boolean) => void;
  onVolume: (v: number) => void;
}) {
  const active = status === 'live' || status === 'connecting' || status === 'token';
  return (
    <div className="card flex flex-wrap items-center gap-3 p-4" data-testid="session-bar">
      <span className={`h-3 w-3 rounded-full ${status === 'live' ? 'bg-ok' : status === 'error' ? 'bg-danger' : active ? 'bg-gold' : 'bg-line'}`} aria-hidden />
      <p role="status" aria-live="polite" className="font-semibold">
        {STATUS_TEXT[status]}
        {status === 'live' && aiSpeaking && <span className="ml-2 font-normal text-muted">· AI가 말하는 중</span>}
      </p>
      {status === 'live' && (
        <>
          <span className="chip border-line bg-bg font-mono text-ink" aria-label={`남은 시간 ${mmss(remaining)}`}>
            남은 시간 {mmss(remaining)}
          </span>
          <div className="flex items-center gap-2" aria-label="마이크 입력 크기">
            <Mic aria-hidden className="h-4 w-4 text-muted" />
            <div className="h-2 w-24 overflow-hidden rounded-full bg-line">
              <div className="h-full bg-ok transition-[width] duration-100" style={{ width: `${Math.round(level * 100)}%` }} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Volume2 aria-hidden className="h-4 w-4" />
            <span className="sr-only">AI 음성 크기</span>
            <input type="range" min={0} max={1} step={0.05} defaultValue={1} onChange={(e) => onVolume(Number(e.target.value))} className="w-24" />
          </label>
        </>
      )}
      <div className="ml-auto flex flex-wrap gap-2">
        {status === 'live' && (
          <>
            <button type="button" className="btn-secondary" aria-pressed={muted} onClick={() => onMute(!muted)}>
              {muted ? <MicOff aria-hidden className="h-4 w-4" /> : <Mic aria-hidden className="h-4 w-4" />}
              {muted ? '마이크 켜기' : '마이크 끄기'}
            </button>
            <button type="button" className="btn-secondary" disabled={!canExtend} onClick={onExtend}>
              <Plus aria-hidden className="h-4 w-4" /> 60초 연장
            </button>
          </>
        )}
        {active && (
          <button type="button" className="btn-danger" onClick={onStop}>
            <Square aria-hidden className="h-4 w-4" /> 세션 종료
          </button>
        )}
      </div>
    </div>
  );
}
