import { describe, expect, it } from 'vitest';
import { TRANSLATE_PRESETS, buildTranslateInstruction, parseGlossary } from '../../src/data/translatePresets';
import { findLanguage, searchLanguages, TRANSLATE_LANGUAGES } from '../../src/config/languages';

describe('용어집·번역 안내문', () => {
  it('여러 구분자 지원, 형식 오류 줄 무시', () => {
    expect(parseGlossary('수요 = demand\n공급 → supply\n잘못된 줄\n = x\n탄력성->elasticity')).toEqual([
      { source: '수요', target: 'demand' },
      { source: '공급', target: 'supply' },
      { source: '탄력성', target: 'elasticity' },
    ]);
  });
  it('안내문은 번역 지침만, 4,000자 이내', () => {
    const s = buildTranslateInstruction({ formality: 'formal', audience: '유학생', glossary: [{ source: '수요', target: 'demand' }], keepUntranslated: 'Python, LMS' });
    expect(s).toContain('Always translate "수요" as "demand".');
    expect(s).toContain('"Python", "LMS"');
    expect(buildTranslateInstruction({ formality: 'none', audience: '', glossary: [], keepUntranslated: '' })).toBe('');
    const long = buildTranslateInstruction({ formality: 'none', audience: '', glossary: Array.from({ length: 100 }, (_, i) => ({ source: 'a'.repeat(30) + i, target: 'b'.repeat(30) })), keepUntranslated: '' });
    expect(long.length).toBeLessThanOrEqual(4000);
  });
  it('프리셋 5종의 언어 코드가 공식 목록에 있음', () => {
    expect(TRANSLATE_PRESETS).toHaveLength(5);
    for (const p of TRANSLATE_PRESETS) {
      expect(findLanguage(p.langA)).toBeDefined();
      expect(findLanguage(p.langB)).toBeDefined();
    }
  });
  it('언어 목록 78개·중복 없음·검색', () => {
    expect(TRANSLATE_LANGUAGES.length).toBe(78);
    expect(new Set(TRANSLATE_LANGUAGES.map((l) => l.code)).size).toBe(78);
    expect(searchLanguages('viet').some((l) => l.code === 'vi')).toBe(true);
  });
});
