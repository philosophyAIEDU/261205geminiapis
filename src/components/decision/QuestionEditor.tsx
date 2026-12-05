import { useId, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Plus, Trash2, Upload } from 'lucide-react';
import { QuestionSetSchema, type DecisionQuestion, type QuestionType } from '../../types/decision';
import { CRITERIA_TEMPLATES } from '../../data/decisionTemplates';
import { downloadJson, stamp } from '../../utils/download';

const TYPE_LABEL: Record<QuestionType, string> = { noul: '예/아니요 (noul)', choice: '보기 중 선택 (choice)', score: '수준 점수 (score)' };

export function validateQuestions(qs: DecisionQuestion[]): string | null {
  const r = QuestionSetSchema.safeParse({ version: 1, name: 'check', questions: qs });
  if (r.success) return null;
  const i = r.error.issues[0];
  const qi = typeof i.path[1] === 'number' ? `${i.path[1] + 1}번 질문: ` : '';
  return `${qi}${i.message}`;
}

function newQuestion(existing: DecisionQuestion[], type: QuestionType): DecisionQuestion {
  let n = existing.length + 1;
  while (existing.some((q) => q.key === `q${n}`)) n++;
  const base = { key: `q${n}`, label: `새 질문 ${n}`, instructions: '', reviewThreshold: 0.7 };
  if (type === 'choice') return { ...base, type, options: [{ id: 'option_a', description: '' }, { id: 'option_b', description: '' }] };
  if (type === 'score') return { ...base, type, levels: ['', '', ''], weight: 1 };
  return { ...base, type };
}

function ListEditor({ items, onChange, label, addLabel, min }: { items: string[]; onChange: (v: string[]) => void; label: (i: number) => string; addLabel: string; min: number }) {
  return (
    <div className="space-y-2">
      {items.map((v, i) => (
        <div key={i} className="flex items-start gap-2">
          <label className="sr-only" htmlFor={`${label(i)}-${i}`}>
            {label(i)}
          </label>
          <span className="mt-2 w-14 shrink-0 text-sm text-muted">{label(i)}</span>
          <input id={`${label(i)}-${i}`} className="input flex-1" value={v} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
          <button type="button" className="btn-ghost px-2" aria-label={`${label(i)} 위로`} disabled={i === 0} onClick={() => onChange(items.map((x, j) => (j === i - 1 ? items[i] : j === i ? items[i - 1] : x)))}>
            <ArrowUp aria-hidden className="h-4 w-4" />
          </button>
          <button type="button" className="btn-ghost px-2" aria-label={`${label(i)} 아래로`} disabled={i === items.length - 1} onClick={() => onChange(items.map((x, j) => (j === i + 1 ? items[i] : j === i ? items[i + 1] : x)))}>
            <ArrowDown aria-hidden className="h-4 w-4" />
          </button>
          <button type="button" className="btn-ghost px-2" aria-label={`${label(i)} 삭제`} disabled={items.length <= min} onClick={() => onChange(items.filter((_, j) => j !== i))}>
            <Trash2 aria-hidden className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" className="btn-ghost text-sm" onClick={() => onChange([...items, ''])}>
        <Plus aria-hidden className="h-4 w-4" /> {addLabel}
      </button>
    </div>
  );
}

function QuestionCard({ q, onChange, onRemove, canRemove, index }: { q: DecisionQuestion; onChange: (q: DecisionQuestion) => void; onRemove: () => void; canRemove: boolean; index: number }) {
  const id = useId();
  return (
    <li className="card space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-base">
          {index + 1}. {q.label || '(이름 없음)'}
        </h4>
        <button type="button" className="btn-ghost text-sm text-danger" onClick={onRemove} disabled={!canRemove}>
          <Trash2 aria-hidden className="h-4 w-4" /> 질문 삭제
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className="label" htmlFor={`${id}-label`}>
            화면 이름
          </label>
          <input id={`${id}-label`} className="input" value={q.label} onChange={(e) => onChange({ ...q, label: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor={`${id}-key`}>
            질문 키(영문)
          </label>
          <input id={`${id}-key`} className="input font-mono" value={q.key} onChange={(e) => onChange({ ...q, key: e.target.value.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) })} />
        </div>
        <div>
          <label className="label" htmlFor={`${id}-type`}>
            질문 유형
          </label>
          <select
            id={`${id}-type`}
            className="input"
            value={q.type}
            onChange={(e) => {
              const t = e.target.value as QuestionType;
              const fresh = newQuestion([], t);
              onChange({ ...q, type: t, options: fresh.options, levels: fresh.levels, weight: fresh.weight });
            }}
          >
            {(Object.keys(TYPE_LABEL) as QuestionType[]).map((t) => (
              <option key={t} value={t}>
                {TYPE_LABEL[t]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor={`${id}-ins`}>
          질문(지시문)
        </label>
        <textarea id={`${id}-ins`} className="input min-h-[70px]" value={q.instructions} onChange={(e) => onChange({ ...q, instructions: e.target.value })} />
      </div>
      {q.type === 'noul' && (
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="label" htmlFor={`${id}-t`}>
              "예"의 뜻(선택)
            </label>
            <input id={`${id}-t`} className="input" value={q.trueDescription ?? ''} onChange={(e) => onChange({ ...q, trueDescription: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor={`${id}-f`}>
              "아니요"의 뜻(선택)
            </label>
            <input id={`${id}-f`} className="input" value={q.falseDescription ?? ''} onChange={(e) => onChange({ ...q, falseDescription: e.target.value })} />
          </div>
        </div>
      )}
      {q.type === 'choice' && (
        <fieldset>
          <legend className="label">보기(2~255개, ID는 영문)</legend>
          <p className="mb-2 text-sm text-muted">공식 API는 보기 ID를 알파벳순으로 정렬해 처리합니다. 순서는 결과에 영향을 주지 않습니다.</p>
          <div className="space-y-2">
            {(q.options ?? []).map((o, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <input aria-label={`보기 ${i + 1} ID`} className="input w-40 font-mono" value={o.id} onChange={(e) => onChange({ ...q, options: q.options?.map((x, j) => (j === i ? { ...x, id: e.target.value.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) } : x)) })} />
                <input aria-label={`보기 ${i + 1} 설명`} className="input min-w-[200px] flex-1" value={o.description} onChange={(e) => onChange({ ...q, options: q.options?.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })} />
                <button type="button" className="btn-ghost px-2" aria-label={`보기 ${i + 1} 삭제`} disabled={(q.options?.length ?? 0) <= 2} onClick={() => onChange({ ...q, options: q.options?.filter((_, j) => j !== i) })}>
                  <Trash2 aria-hidden className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button type="button" className="btn-ghost text-sm" onClick={() => onChange({ ...q, options: [...(q.options ?? []), { id: `option_${(q.options?.length ?? 0) + 1}`, description: '' }] })}>
              <Plus aria-hidden className="h-4 w-4" /> 보기 추가
            </button>
          </div>
        </fieldset>
      )}
      {q.type === 'score' && (
        <fieldset>
          <legend className="label">수준(낮음 → 높음 순서, 2~255개)</legend>
          <ListEditor items={q.levels ?? []} onChange={(levels) => onChange({ ...q, levels })} label={(i) => `수준 ${i}`} addLabel="수준 추가" min={2} />
        </fieldset>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        {q.type === 'score' && (
          <div>
            <label className="label" htmlFor={`${id}-w`}>
              가중치(0~100)
            </label>
            <input id={`${id}-w`} type="number" min={0} max={100} className="input" value={q.weight ?? 1} onChange={(e) => onChange({ ...q, weight: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })} />
          </div>
        )}
        <div>
          <label className="label" htmlFor={`${id}-r`}>
            검토 필요 기준(신뢰도 %)
          </label>
          <input
            id={`${id}-r`}
            type="number"
            min={0}
            max={100}
            className="input"
            value={Math.round((q.reviewThreshold ?? 0.7) * 100)}
            onChange={(e) => onChange({ ...q, reviewThreshold: Math.max(0, Math.min(100, Number(e.target.value) || 0)) / 100 })}
          />
        </div>
      </div>
    </li>
  );
}

/** 판단 기준(질문 목록) 편집기 — 템플릿·JSON 가져오기/내보내기 */
export function QuestionEditor({ value, onChange, name = '판단 기준' }: { value: DecisionQuestion[]; onChange: (v: DecisionQuestion[]) => void; name?: string }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const error = validateQuestions(value);

  const importJson = async (f: File) => {
    if (f.size > 1_000_000) return setMsg({ tone: 'err', text: 'JSON 파일은 1MB 이하만 가져올 수 있습니다.' });
    try {
      const parsed = QuestionSetSchema.safeParse(JSON.parse(await f.text()));
      if (!parsed.success) {
        const i = parsed.error.issues[0];
        return setMsg({ tone: 'err', text: `형식 오류: ${i.path.join('.')} — ${i.message}` });
      }
      onChange(parsed.data.questions);
      setMsg({ tone: 'ok', text: `"${parsed.data.name}" 기준(${parsed.data.questions.length}개 질문)을 가져왔습니다.` });
    } catch {
      setMsg({ tone: 'err', text: 'JSON 파일을 읽지 못했습니다.' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <label className="label" htmlFor="tpl-select">
            템플릿 불러오기
          </label>
          <select
            id="tpl-select"
            className="input"
            defaultValue=""
            onChange={(e) => {
              const t = CRITERIA_TEMPLATES.find((x) => x.name === e.target.value);
              if (t) {
                onChange(structuredClone(t.questions));
                setMsg({ tone: 'ok', text: `"${t.name}" 템플릿을 불러왔습니다.` });
              }
              e.target.value = '';
            }}
          >
            <option value="" disabled>
              선택하세요
            </option>
            {CRITERIA_TEMPLATES.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
          <Upload aria-hidden className="h-4 w-4" /> JSON 가져오기
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importJson(f);
            e.target.value = '';
          }}
        />
        <button type="button" className="btn-secondary" disabled={!!error} onClick={() => downloadJson(`decision-criteria-${stamp()}.json`, { version: 1, name, questions: value })}>
          <Download aria-hidden className="h-4 w-4" /> JSON 내보내기
        </button>
      </div>
      {msg && (
        <p role="status" className={msg.tone === 'ok' ? 'text-ok' : 'text-danger'}>
          {msg.text}
        </p>
      )}
      <ul className="space-y-3">
        {value.map((q, i) => (
          <QuestionCard key={i} index={i} q={q} canRemove={value.length > 1} onChange={(nq) => onChange(value.map((x, j) => (j === i ? nq : x)))} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        {(['score', 'choice', 'noul'] as QuestionType[]).map((t) => (
          <button key={t} type="button" className="btn-secondary text-sm" disabled={value.length >= 1000} onClick={() => onChange([...value, newQuestion(value, t)])}>
            <Plus aria-hidden className="h-4 w-4" /> {TYPE_LABEL[t]} 추가
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-danger">
          실행 전 확인: {error}
        </p>
      )}
    </div>
  );
}
