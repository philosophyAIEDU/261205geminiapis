import { useId, useMemo, useState } from 'react';
import { PRIORITY_LANGUAGE_CODES, TRANSLATE_LANGUAGES, findLanguage, searchLanguages } from '../../config/languages';

/** 78개 공식 언어 중 선택 — 자주 쓰는 언어를 위에, 검색 지원 */
export function LanguagePicker({ label, value, onChange, disabled }: { label: string; value: string; onChange: (code: string) => void; disabled?: boolean }) {
  const id = useId();
  const [q, setQ] = useState('');
  const list = useMemo(() => (q.trim() ? searchLanguages(q) : TRANSLATE_LANGUAGES), [q]);
  const priority = PRIORITY_LANGUAGE_CODES.map((c) => findLanguage(c)).filter((l) => !!l && list.includes(l));
  const rest = list.filter((l) => !(PRIORITY_LANGUAGE_CODES as readonly string[]).includes(l.code));
  const name = (c: string) => {
    const l = findLanguage(c);
    return l ? (l.ko !== l.en ? `${l.ko} (${l.en})` : l.en) : c;
  };
  return (
    <div>
      <label className="label" htmlFor={`${id}-sel`}>
        {label}
      </label>
      <input aria-label={`${label} 검색`} className="input mb-2" placeholder="언어 검색(예: 베트남, Spanish, fr)" value={q} onChange={(e) => setQ(e.target.value)} disabled={disabled} />
      <select id={`${id}-sel`} className="input" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        {!list.some((l) => l.code === value) && <option value={value}>{name(value)}</option>}
        {priority.length > 0 && (
          <optgroup label="자주 쓰는 언어">
            {priority.map((l) => (
              <option key={l!.code} value={l!.code}>
                {name(l!.code)} · {l!.code}
              </option>
            ))}
          </optgroup>
        )}
        <optgroup label={q ? '검색 결과' : '전체 언어'}>
          {rest.map((l) => (
            <option key={l.code} value={l.code}>
              {name(l.code)} · {l.code}
            </option>
          ))}
        </optgroup>
      </select>
    </div>
  );
}
