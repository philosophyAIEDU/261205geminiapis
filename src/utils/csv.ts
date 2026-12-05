/**
 * CSV 처리 — 한 행 = 한 요청 원칙
 * - UTF-8 우선, 실패하면 CP949(EUC-KR)로 해석 (엑셀 한글 CSV 대응)
 * - 결과 CSV는 엑셀 호환을 위해 UTF-8 BOM 포함
 */
import Papa from 'papaparse';

export interface ParsedCsv {
  headers: string[];
  rows: Record<string, string>[];
  encoding: 'utf-8' | 'euc-kr';
}

/** 바이트 → 문자열 (UTF-8 엄격 → 실패 시 EUC-KR) */
export function decodeCsvBytes(bytes: Uint8Array): { text: string; encoding: 'utf-8' | 'euc-kr' } {
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { text: text.replace(/^\uFEFF/, ''), encoding: 'utf-8' };
  } catch {
    return { text: new TextDecoder('euc-kr').decode(bytes), encoding: 'euc-kr' };
  }
}

export function parseCsvText(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const r = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: 'greedy', transformHeader: (h) => h.trim() });
  const headers = (r.meta.fields ?? []).filter((h) => h.length > 0);
  const rows = r.data.map((row) => Object.fromEntries(headers.map((h) => [h, String(row[h] ?? '').trim()])));
  return { headers, rows };
}

export async function parseCsvFile(file: Blob): Promise<ParsedCsv> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { text, encoding } = decodeCsvBytes(bytes);
  return { ...parseCsvText(text), encoding };
}

/** 엑셀 수식 주입 방지 */
function safeCell(v: unknown): string {
  const s = v == null ? '' : String(v);
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

export function toCsv(headers: string[], rows: Array<Record<string, unknown>>): string {
  const data = rows.map((r) => headers.map((h) => safeCell(r[h])));
  return '﻿' + Papa.unparse({ fields: headers, data });
}

/**
 * 동시 실행 제한 작업 풀. 취소(AbortSignal) 시 새 작업을 시작하지 않습니다.
 * 🔴 실패한 작업을 자동으로 다시 실행하지 않습니다.
 */
export async function runPool<T>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<void>,
  signal?: AbortSignal,
): Promise<void> {
  let next = 0;
  const n = Math.max(1, Math.min(concurrency, items.length));
  const lanes = Array.from({ length: n }, async () => {
    while (!signal?.aborted) {
      const i = next++;
      if (i >= items.length) return;
      await worker(items[i], i);
    }
  });
  await Promise.all(lanes);
}
