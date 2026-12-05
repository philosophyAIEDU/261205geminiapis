import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Download, FileUp, Play, RotateCcw, Square } from 'lucide-react';
import type { LabContext } from '../lab/LabShell';
import type { DecisionQuestion } from '../../types/decision';
import type { Answer } from '../../types/decisionApi';
import { SURVEY_TEMPLATE } from '../../data/decisionTemplates';
import { SAMPLE_SURVEY_CSV } from '../../data/sampleSurveys';
import { parseCsvFile, parseCsvText, runPool, toCsv, type ParsedCsv } from '../../utils/csv';
import { downloadText, stamp } from '../../utils/download';
import { modeLevel, needsReview, noulLabel } from '../../utils/scoring';
import { buildRequest, runDecision } from '../../services/decisionService';
import { mockDecision } from '../../mocks/decisionMock';
import { ApiError, friendly } from '../../utils/errorMapper';
import { useSettings } from '../../contexts/SettingsContext';
import { useConfirmRun } from '../../hooks/useConfirmRun';
import { QuestionEditor, validateQuestions } from './QuestionEditor';
import { DistributionChart } from '../charts/ProbabilityBars';
import { Accordion } from '../common/Accordion';
import { Notice } from '../common/ui';

type RowStatus = 'pending' | 'running' | 'done' | 'error' | 'cancelled';
interface RowResult {
  status: RowStatus;
  answers?: Record<string, Answer>;
  error?: string;
}

const MAX_FILE = 2_000_000;
const HARD_MAX_ROWS = 1000;

export function CsvTab({ ctx }: { ctx: LabContext }) {
  const id = useId();
  const [csv, setCsv] = useState<ParsedCsv | null>(null);
  const [column, setColumn] = useState('');
  const [maxRows, setMaxRows] = useState(50);
  const [concurrency, setConcurrency] = useState(2);
  const [questions, setQuestions] = useState<DecisionQuestion[]>(() => structuredClone(SURVEY_TEMPLATE.questions));
  const [results, setResults] = useState<RowResult[]>([]);
  const [running, setRunning] = useState(false);
  const [resultExample, setResultExample] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [summaryKey, setSummaryKey] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const { canRequest, addRequests, limits } = useSettings();
  const { confirm, dialog } = useConfirmRun('decision');

  useEffect(() => () => abortRef.current?.abort(), []);

  const load = (p: ParsedCsv) => {
    setCsv(p);
    setResults([]);
    // 평균 글자 수가 가장 긴 열을 판단 대상으로 추정(교수님이 바꿀 수 있음)
    const avg = (h: string) => p.rows.slice(0, 50).reduce((a, r) => a + (r[h]?.length ?? 0), 0);
    const guess = [...p.headers].sort((a, b) => avg(b) - avg(a))[0] ?? '';
    setColumn(guess);
    setMsg(`${p.rows.length}행을 읽었습니다 (인코딩: ${p.encoding === 'utf-8' ? 'UTF-8' : 'CP949/EUC-KR'}).`);
  };

  const onFile = async (f: File) => {
    if (f.size > MAX_FILE) return setMsg('CSV 파일은 2MB 이하만 사용할 수 있습니다.');
    if (!/\.csv$/i.test(f.name) && f.type !== 'text/csv') return setMsg('CSV 파일(.csv)만 올릴 수 있습니다.');
    try {
      load(await parseCsvFile(f));
    } catch {
      setMsg('CSV 파일을 읽지 못했습니다.');
    }
  };

  const limit = Math.min(maxRows, HARD_MAX_ROWS, csv?.rows.length ?? 0);
  const target = csv ? csv.rows.slice(0, limit) : [];

  const exec = async (indices: number[]) => {
    if (!csv || !column) return;
    const qErr = validateQuestions(questions);
    if (qErr) return setMsg(`판단 기준 오류: ${qErr}`);
    const todo = indices.filter((i) => (csv.rows[i][column] ?? '').trim().length > 0);
    if (!todo.length) return setMsg('선택한 열에 판단할 내용이 없습니다.');
    const example = ctx.mode === 'example';
    if (!example) {
      if (!ctx.apiKey) return setMsg('API 키를 먼저 입력해 주세요.');
      if (!canRequest('decision', todo.length)) return setMsg(`이 탭의 요청 한도(${limits.maxRequestsPerLab}건)를 넘습니다. 행 수를 줄이거나 설정에서 한도를 바꿔 주세요.`);
      const ok = await confirm({
        action: `CSV ${todo.length}행 판단`,
        details: [`요청 ${todo.length}건(한 행 = 한 요청) · 동시 ${concurrency}건`, `질문 ${questions.length}개`, '실패한 행은 자동으로 다시 보내지 않습니다.'],
      });
      if (!ok) return;
    }
    const snapshot = structuredClone(questions);
    const ac = new AbortController();
    abortRef.current = ac;
    setRunning(true);
    setResultExample(example);
    setMsg(null);
    setResults((prev) => {
      const next = Array.from({ length: target.length }, (_, i) => prev[i] ?? { status: 'pending' as RowStatus });
      for (const i of todo) next[i] = { status: 'pending' };
      return next;
    });
    const update = (i: number, r: RowResult) => setResults((prev) => prev.map((x, j) => (j === i ? r : x)));
    await runPool(
      todo,
      concurrency,
      async (rowIndex) => {
        const text = csv.rows[rowIndex][column];
        update(rowIndex, { status: 'running' });
        if (example) {
          await new Promise((r) => setTimeout(r, 120));
          update(rowIndex, { status: 'done', answers: mockDecision(text, snapshot).answers });
          return;
        }
        addRequests('decision');
        try {
          const r = await runDecision(ctx.apiKey as string, buildRequest(text, snapshot), { signal: ac.signal });
          update(rowIndex, { status: 'done', answers: r.response.answers });
        } catch (e) {
          if (e instanceof DOMException && e.name === 'AbortError') return update(rowIndex, { status: 'cancelled' });
          const fe = e instanceof ApiError ? e.friendlyError : friendly('UNKNOWN');
          update(rowIndex, { status: 'error', error: `${fe.title}${fe.devCode ? ` (${fe.devCode})` : ''}` });
          // 한도 초과면 나머지 행을 더 보내지 않음
          if (fe.kind === 'QUOTA' || fe.kind === 'INVALID_KEY' || fe.kind === 'BILLING') ac.abort();
        }
      },
      ac.signal,
    );
    setResults((prev) => prev.map((r) => (r.status === 'pending' || r.status === 'running' ? { status: 'cancelled' } : r)));
    setRunning(false);
  };

  const failed = results.map((r, i) => (r.status === 'error' || r.status === 'cancelled' ? i : -1)).filter((i) => i >= 0);
  const done = results.filter((r) => r.status === 'done').length;

  const sq = questions.find((q) => q.key === summaryKey) ?? questions[0];
  const chartRows = useMemo(() => {
    if (!sq) return [];
    const cats: Array<{ code: string; label: string; match: (a: Answer) => boolean }> =
      sq.type === 'noul'
        ? [
            { code: '예', label: '예 (확률 50% 이상)', match: (a) => a.type === 'noul' && a.noul >= 0.5 },
            { code: '아니요', label: '아니요 (확률 50% 미만)', match: (a) => a.type === 'noul' && a.noul < 0.5 },
          ]
        : sq.type === 'choice'
          ? (sq.options ?? []).map((o) => ({ code: o.id, label: o.description, match: (a: Answer) => a.type === 'choice' && a.choice === o.id }))
          : (sq.levels ?? []).map((l, i) => ({ code: `수준${i}`, label: l, match: (a: Answer) => a.type === 'score' && modeLevel(a) === i }));
    return cats.map((c) => ({ code: c.code, label: c.label, count: results.filter((r) => r.answers?.[sq.key] && c.match(r.answers[sq.key])).length }));
  }, [results, sq]);

  const exportCsv = () => {
    if (!csv) return;
    const extra: string[] = ['판단상태', '결과종류', '검토필요'];
    for (const q of questions) {
      if (q.type === 'noul') extra.push(`${q.key}_예확률`);
      if (q.type === 'choice') extra.push(`${q.key}_선택`);
      if (q.type === 'score') extra.push(`${q.key}_최빈수준`, `${q.key}_기댓값`);
      extra.push(`${q.key}_신뢰도`);
    }
    extra.push('오류');
    const rows = target.map((row, i) => {
      const r = results[i];
      const o: Record<string, unknown> = { ...row, 판단상태: r?.status ?? '미실행', 결과종류: resultExample ? '예시(가짜 값, 실제 AI 결과 아님)' : '실제 API 결과', 오류: r?.error ?? '' };
      const review: string[] = [];
      for (const q of questions) {
        const a = r?.answers?.[q.key];
        if (!a) continue;
        if (needsReview(a, q)) review.push(q.label);
        if (a.type === 'noul') o[`${q.key}_예확률`] = a.noul;
        if (a.type === 'choice') o[`${q.key}_선택`] = a.choice;
        if (a.type === 'score') {
          o[`${q.key}_최빈수준`] = modeLevel(a);
          o[`${q.key}_기댓값`] = a.score;
        }
        o[`${q.key}_신뢰도`] = a.confidence;
      }
      o['검토필요'] = review.join('; ');
      return o;
    });
    downloadText(`decision-results-${stamp()}.csv`, toCsv([...csv.headers, ...extra], rows), 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-5">
      <Notice tone="info" title="한 행 = 한 요청">
        여러 응답을 한 요청에 묶으면 Decision 1이 각각을 따로 판단하지 않습니다. 이 사이트는 행마다 따로 요청을 보내며, 기본 동시 2건·최대 {HARD_MAX_ROWS}행으로 제한합니다.
      </Notice>
      <div className="flex flex-wrap items-center gap-2">
        <label className="btn-secondary cursor-pointer">
          <FileUp aria-hidden className="h-4 w-4" /> CSV 파일 올리기
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onFile(f);
              e.target.value = '';
            }}
          />
        </label>
        <button type="button" className="btn-ghost" onClick={() => load({ ...parseCsvText(SAMPLE_SURVEY_CSV), encoding: 'utf-8' })}>
          가상 설문 예시 불러오기(8행)
        </button>
        {msg && (
          <p role="status" className="text-sm">
            {msg}
          </p>
        )}
      </div>

      {csv && (
        <>
          <div className="grid gap-3 md:grid-cols-3">
            <div>
              <label className="label" htmlFor={`${id}-col`}>
                판단할 열
              </label>
              <select id={`${id}-col`} className="input" value={column} onChange={(e) => setColumn(e.target.value)}>
                {csv.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor={`${id}-max`}>
                최대 처리 행 수
              </label>
              <input id={`${id}-max`} type="number" min={1} max={HARD_MAX_ROWS} className="input" value={maxRows} onChange={(e) => setMaxRows(Math.max(1, Math.min(HARD_MAX_ROWS, Number(e.target.value) || 1)))} />
              <p className="mt-1 text-sm text-muted">
                전체 {csv.rows.length}행 중 앞 {limit}행 처리
              </p>
            </div>
            <div>
              <label className="label" htmlFor={`${id}-con`}>
                동시 요청 수
              </label>
              <select id={`${id}-con`} className="input" value={concurrency} onChange={(e) => setConcurrency(Number(e.target.value))}>
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}건{n === 2 ? ' (기본)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Accordion title={`판단 기준 보기·수정 (${questions.length}개 질문)`}>
            <QuestionEditor value={questions} onChange={setQuestions} name={SURVEY_TEMPLATE.name} />
          </Accordion>

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={running || !column || limit === 0} onClick={() => void exec(target.map((_, i) => i))}>
              <Play aria-hidden className="h-4 w-4" /> {ctx.mode === 'example' ? `${limit}행 예시 결과 보기` : `${limit}행 판단 실행`}
            </button>
            {running && (
              <button type="button" className="btn-danger" onClick={() => abortRef.current?.abort()}>
                <Square aria-hidden className="h-4 w-4" /> 중지(남은 행 취소)
              </button>
            )}
            {!running && failed.length > 0 && (
              <button type="button" className="btn-secondary" onClick={() => void exec(failed)}>
                <RotateCcw aria-hidden className="h-4 w-4" /> 실패·취소된 {failed.length}행만 다시 실행
              </button>
            )}
            {!running && done > 0 && (
              <button type="button" className="btn-secondary" onClick={exportCsv}>
                <Download aria-hidden className="h-4 w-4" /> 결과 CSV 내려받기
              </button>
            )}
          </div>

          {results.length > 0 && (
            <div className={`space-y-4 rounded-card ${resultExample ? 'example-frame p-4' : ''}`} data-example={resultExample}>
              {resultExample && <p className="font-bold">예시 결과 — 실제 AI API 실행 결과가 아닙니다.</p>}
              <p role="status" aria-live="polite">
                완료 {done} / {results.length}행 · 실패 {results.filter((r) => r.status === 'error').length} · 취소 {results.filter((r) => r.status === 'cancelled').length}
              </p>
              {done > 0 && sq && (
                <div className="card p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="label m-0" htmlFor={`${id}-sum`}>
                      분포를 볼 질문
                    </label>
                    <select id={`${id}-sum`} className="input w-auto" value={sq.key} onChange={(e) => setSummaryKey(e.target.value)}>
                      {questions.map((q) => (
                        <option key={q.key} value={q.key}>
                          {q.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <DistributionChart rows={chartRows} title={`${sq.label} 결과 분포`} />
                </div>
              )}
              <div className="max-h-[420px] overflow-auto rounded-card border border-line bg-card">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">행별 판단 결과</caption>
                  <thead className="sticky top-0 bg-bg">
                    <tr>
                      <th className="p-2">#</th>
                      <th className="p-2">{column}</th>
                      {questions.map((q) => (
                        <th key={q.key} className="p-2">
                          {q.label}
                        </th>
                      ))}
                      <th className="p-2">상태</th>
                    </tr>
                  </thead>
                  <tbody>
                    {target.map((row, i) => {
                      const r = results[i];
                      return (
                        <tr key={i} className="border-t border-line align-top">
                          <td className="p-2">{i + 1}</td>
                          <td className="max-w-xs p-2">{row[column]}</td>
                          {questions.map((q) => {
                            const a = r?.answers?.[q.key];
                            if (!a) return <td key={q.key} className="p-2 text-muted">—</td>;
                            const txt =
                              a.type === 'noul'
                                ? `${noulLabel(a.noul)} ${Math.round(a.noul * 100)}%`
                                : a.type === 'choice'
                                  ? (q.options?.find((o) => o.id === a.choice)?.description ?? a.choice)
                                  : `수준 ${modeLevel(a)}`;
                            return (
                              <td key={q.key} className="p-2">
                                {txt}
                                {needsReview(a, q) && <span className="ml-1 font-semibold text-gold-ink">· 검토</span>}
                              </td>
                            );
                          })}
                          <td className="p-2">
                            {r?.status === 'error' ? <span className="text-danger">{r.error}</span> : ({ pending: '대기', running: '진행 중', done: '완료', cancelled: '취소됨' } as Record<string, string>)[r?.status ?? ''] ?? '미실행'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
      {dialog}
    </div>
  );
}
