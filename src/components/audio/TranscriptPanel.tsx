import { useEffect, useRef } from 'react';
import { Download, Trash2 } from 'lucide-react';
import type { TranscriptEntry } from '../../hooks/useRealtimeSession';
import { downloadText, stamp } from '../../utils/download';

export function transcriptToText(list: TranscriptEntry[], labels: { user: string; ai: string }, format: 'md' | 'txt', title: string, example = false): string {
  const head = format === 'md' ? `# ${title}\n\n` : `${title}\n\n`;
  const warn = example ? (format === 'md' ? '> ⚠ 예시 모드 기록 — 실제 AI 실행 결과가 아닙니다.\n\n' : '[예시 모드 기록 — 실제 AI 실행 결과가 아닙니다]\n\n') : '';
  const body = list
    .filter((e) => e.text.trim())
    .map((e) => {
      const who = e.role === 'user' ? labels.user : e.role === 'ai' ? labels.ai : '안내';
      const lang = e.languageCode ? ` (${e.languageCode})` : '';
      const time = e.at.toLocaleTimeString('ko-KR');
      return format === 'md' ? `**${who}${lang}** · ${time}  \n${e.text.trim()}\n` : `[${time}] ${who}${lang}: ${e.text.trim()}`;
    })
    .join('\n');
  return head + warn + body + '\n';
}

export function TranscriptPanel({
  entries,
  labels,
  title,
  onClear,
  large = false,
  example = false,
  emptyText = '대화가 시작되면 자막이 여기에 표시됩니다.',
}: {
  entries: TranscriptEntry[];
  labels: { user: string; ai: string };
  title: string;
  onClear?: () => void;
  large?: boolean;
  example?: boolean;
  emptyText?: string;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [entries]);
  const has = entries.some((e) => e.text.trim());
  return (
    <section className={`card flex flex-col p-4 ${example ? 'example-frame' : ''}`} aria-label={title}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h3 className="text-base">{title}</h3>
        <div className="ml-auto flex gap-1">
          <button type="button" className="btn-ghost px-2 text-sm" disabled={!has} onClick={() => downloadText(`transcript-${stamp()}.md`, transcriptToText(entries, labels, 'md', title, example), 'text/markdown;charset=utf-8')}>
            <Download aria-hidden className="h-4 w-4" /> .md
          </button>
          <button type="button" className="btn-ghost px-2 text-sm" disabled={!has} onClick={() => downloadText(`transcript-${stamp()}.txt`, transcriptToText(entries, labels, 'txt', title, example))}>
            <Download aria-hidden className="h-4 w-4" /> .txt
          </button>
          {onClear && (
            <button type="button" className="btn-ghost px-2 text-sm" disabled={!has} onClick={onClear}>
              <Trash2 aria-hidden className="h-4 w-4" /> 지우기
            </button>
          )}
        </div>
      </div>
      <div className={`max-h-[460px] min-h-[200px] space-y-3 overflow-y-auto ${large ? 'text-2xl leading-relaxed' : ''}`} aria-live="polite" aria-relevant="additions">
        {!has && <p className="text-muted">{emptyText}</p>}
        {entries
          .filter((e) => e.text.trim())
          .map((e) => (
            <div key={e.id} className={`rounded-lg p-3 ${e.role === 'user' ? 'bg-bg' : e.role === 'ai' ? 'bg-live-soft' : 'border border-dashed border-line'}`}>
              <p className="text-sm font-semibold text-muted">
                {e.role === 'user' ? labels.user : e.role === 'ai' ? labels.ai : '안내'}
                {e.languageCode && <span className="ml-1 font-mono">({e.languageCode})</span>}
                {!e.final && <span className="ml-1">· 듣는 중…</span>}
              </p>
              <p className="whitespace-pre-wrap">{e.text}</p>
            </div>
          ))}
        <div ref={endRef} />
      </div>
      <p className="mt-2 text-xs text-muted">자막은 이 탭에만 있으며 저장되지 않습니다. 필요하면 내려받으세요(학생 동의 후).</p>
    </section>
  );
}
