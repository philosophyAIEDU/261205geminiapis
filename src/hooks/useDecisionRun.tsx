import { useCallback, useEffect, useRef, useState } from 'react';
import type { DecisionQuestion } from '../types/decision';
import type { DecisionResponse, InputBlock } from '../types/decisionApi';
import { buildRequest, runDecision, type CallMode } from '../services/decisionService';
import { mockDecision } from '../mocks/decisionMock';
import { ApiError, friendly, type FriendlyError } from '../utils/errorMapper';
import { useSettings } from '../contexts/SettingsContext';
import { useApiKey } from '../contexts/ApiKeyContext';
import { useConfirmRun } from './useConfirmRun';
import type { LabMode } from '../components/lab/LabShell';
import { validateQuestions } from '../components/decision/QuestionEditor';

export interface DecisionRunState {
  status: 'idle' | 'running' | 'done' | 'error';
  response?: DecisionResponse;
  raw?: unknown;
  elapsedMs?: number;
  error?: FriendlyError;
  example?: boolean;
  /** 결과를 만든 질문 스냅샷 */
  questions?: DecisionQuestion[];
}

/** 단건 판단 실행(실제/예시). 실패 시 자동 재시도하지 않습니다. */
export function useDecisionRun(mode: LabMode, apiKey: string | null) {
  const [state, setState] = useState<DecisionRunState>({ status: 'idle' });
  const abortRef = useRef<AbortController | null>(null);
  const { canRequest, addRequests } = useSettings();
  const { reportStatus } = useApiKey();
  const { confirm, dialog } = useConfirmRun('decision');

  useEffect(() => () => abortRef.current?.abort(), []);

  const run = useCallback(
    async (input: string | InputBlock[], questions: DecisionQuestion[], opts: { callMode?: CallMode; action: string; exampleText?: string }) => {
      const qErr = validateQuestions(questions);
      if (qErr) {
        setState({ status: 'error', error: friendly('BAD_REQUEST', 'QUESTION_INVALID', qErr) });
        return;
      }
      const snapshot = structuredClone(questions);
      if (mode === 'example') {
        setState({ status: 'running', example: true });
        await new Promise((r) => setTimeout(r, 400));
        const text = typeof input === 'string' ? input : (opts.exampleText ?? 'example');
        const response = mockDecision(text, snapshot);
        setState({ status: 'done', response, raw: response, example: true, questions: snapshot });
        return;
      }
      if (!apiKey) {
        setState({ status: 'error', error: friendly('NO_KEY') });
        return;
      }
      if (!canRequest('decision')) {
        setState({ status: 'error', error: friendly('QUOTA', 'SITE_LIMIT', '이 탭에서 정한 요청 한도에 도달했습니다. 설정에서 한도를 바꿀 수 있습니다.') });
        return;
      }
      const ok = await confirm({
        action: opts.action,
        details: [`요청 1건 · 질문 ${questions.length}개`, opts.callMode === 'direct' ? '브라우저에서 Google로 직접 전송' : '이 사이트 서버를 거쳐 Google로 전송'],
      });
      if (!ok) return;
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setState({ status: 'running' });
      addRequests('decision');
      try {
        const r = await runDecision(apiKey, buildRequest(input, snapshot), { mode: opts.callMode, signal: ac.signal });
        reportStatus('decision', 'AVAILABLE');
        setState({ status: 'done', response: r.response, raw: r.raw, elapsedMs: r.elapsedMs, example: false, questions: snapshot });
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') {
          setState({ status: 'idle' });
          return;
        }
        if (e instanceof ApiError) {
          if (e.friendlyError.kind === 'QUOTA') reportStatus('decision', 'QUOTA_EXCEEDED');
          if (e.friendlyError.kind === 'PERMISSION') reportStatus('decision', 'PERMISSION_REQUIRED');
          setState({ status: 'error', error: e.friendlyError, raw: e.raw });
        } else setState({ status: 'error', error: friendly('UNKNOWN', 'CLIENT') });
      }
    },
    [mode, apiKey, canRequest, addRequests, confirm, reportStatus],
  );

  const cancel = useCallback(() => abortRef.current?.abort(), []);
  const reset = useCallback(() => setState({ status: 'idle' }), []);
  return { state, run, cancel, reset, dialog };
}
