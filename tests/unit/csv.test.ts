import { describe, expect, it } from 'vitest';
import { decodeCsvBytes, parseCsvText, runPool, toCsv } from '../../src/utils/csv';

describe('CSV', () => {
  it('UTF-8(BOM) 해석', () => {
    const bytes = new TextEncoder().encode('﻿이름,응답\n1,좋아요');
    const r = decodeCsvBytes(bytes);
    expect(r.encoding).toBe('utf-8');
    expect(parseCsvText(r.text).rows[0]).toEqual({ 이름: '1', 응답: '좋아요' });
  });
  it('CP949(EUC-KR) 바이트 대체 해석', () => {
    // "가" = 0xB0 0xA1 (EUC-KR)
    const r = decodeCsvBytes(new Uint8Array([0xb0, 0xa1, 0x0a]));
    expect(r.encoding).toBe('euc-kr');
    expect(r.text.startsWith('가')).toBe(true);
  });
  it('빈 줄 무시·따옴표 안 쉼표', () => {
    const r = parseCsvText('a,b\n"1,2",x\n\n');
    expect(r.rows).toEqual([{ a: '1,2', b: 'x' }]);
  });
  it('내보내기: BOM + 수식 주입 방지', () => {
    const s = toCsv(['v'], [{ v: '=SUM(A1)' }]);
    expect(s.startsWith('﻿')).toBe(true);
    expect(s).toContain("'=SUM(A1)");
  });
});

describe('runPool', () => {
  it('동시 실행 수를 넘지 않는다', async () => {
    let active = 0;
    let peak = 0;
    const seen: number[] = [];
    await runPool([1, 2, 3, 4, 5, 6], 2, async (n) => {
      active++;
      peak = Math.max(peak, active);
      await new Promise((r) => setTimeout(r, 5));
      seen.push(n);
      active--;
    });
    expect(peak).toBe(2);
    expect(seen.sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('취소되면 새 작업을 시작하지 않는다', async () => {
    const ac = new AbortController();
    const seen: number[] = [];
    await runPool(
      [1, 2, 3, 4],
      1,
      async (n) => {
        seen.push(n);
        if (n === 2) ac.abort();
      },
      ac.signal,
    );
    expect(seen).toEqual([1, 2]);
  });
});
