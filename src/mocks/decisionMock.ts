/**
 * 🔴 예시 모드 전용 가짜 응답 — 실제 AI 실행 결과가 아닙니다.
 * 입력 글과 질문으로 결정적인(항상 같은) 의사 난수를 만들어 응답 "형식"만 보여 줍니다.
 * 서비스 코드(src/services)에서 import 하지 않습니다(ESLint 규칙으로 차단).
 */
import type { Answer, DecisionResponse } from '../types/decisionApi';
import type { DecisionQuestion } from '../types/decision';

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let x = seed || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 10_000) / 10_000;
  };
}

function distribution(n: number, peak: number, r: () => number): number[] {
  const raw = Array.from({ length: n }, (_, i) => Math.exp(-Math.abs(i - peak) * (1.2 + r())) + r() * 0.05);
  const s = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => Math.round((v / s) * 100) / 100);
}

export function mockDecision(inputText: string, questions: DecisionQuestion[]): DecisionResponse {
  const answers: Record<string, Answer> = {};
  const lenBias = Math.min(1, inputText.length / 900);
  for (const q of questions) {
    const r = rng(hash(inputText + '|' + q.key));
    if (q.type === 'noul') {
      const p = Math.round(Math.min(0.99, Math.max(0.01, 0.15 + lenBias * 0.6 + (r() - 0.5) * 0.3)) * 100) / 100;
      answers[q.key] = { type: 'noul', noul: p, confidence: Math.max(p, 1 - p) };
    } else if (q.type === 'choice') {
      const opts = [...(q.options ?? [])].map((o) => o.id).sort();
      const d = distribution(opts.length, Math.floor(r() * opts.length), r);
      const probabilities = Object.fromEntries(opts.map((id, i) => [id, d[i]]));
      const bestI = d.indexOf(Math.max(...d));
      answers[q.key] = { type: 'choice', choice: opts[bestI], probabilities, confidence: d[bestI] };
    } else {
      const levels = q.levels ?? [];
      const n = levels.length;
      const peak = Math.min(n - 1, Math.round(lenBias * (n - 1) + (r() - 0.5)));
      const d = distribution(n, peak, r);
      const probabilities = Object.fromEntries(d.map((p, i) => [String(i), p]));
      const score = Math.round(d.reduce((a, p, i) => a + p * i, 0) * 100) / 100;
      answers[q.key] = {
        type: 'score',
        score,
        probabilities,
        legend: Object.fromEntries(levels.map((l, i) => [String(i), l])),
        confidence: Math.max(...d),
      };
    }
  }
  const tokens = Math.round(inputText.length * 0.9 + questions.length * 60);
  return { answers, usage: { total_input_tokens: tokens, total_output_tokens: 0, total_tokens: tokens } };
}
