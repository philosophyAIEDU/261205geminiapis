import { describe, expect, it } from 'vitest';
import { GENIE_SCENARIOS, promptWarnings } from '../../src/data/genieScenarios';
import { KEY_MAP } from '../../src/services/genieService';

describe('Genie 시나리오', () => {
  it('6종, 경고 없는 프롬프트, E/Q 동작 2개', () => {
    expect(GENIE_SCENARIOS).toHaveLength(6);
    for (const s of GENIE_SCENARIOS) {
      expect(promptWarnings(s.prompt)).toEqual([]);
      expect(s.actions.map((a) => a.key).sort()).toEqual(['KeyE', 'KeyQ']);
      expect(s.observe.length).toBeGreaterThanOrEqual(3);
    }
  });
  it('브랜드·인명 의심 표현 경고', () => {
    expect(promptWarnings('A street with a famous brand logo').length).toBeGreaterThan(0);
    expect(promptWarnings('Walk with John Smith in a park').length).toBeGreaterThan(0);
  });
  it('공식 기본 입력 8개만 매핑(key_e·space 제외)', () => {
    expect(Object.values(KEY_MAP).sort()).toEqual(['arrow_down', 'arrow_left', 'arrow_right', 'arrow_up', 'key_a', 'key_d', 'key_s', 'key_w']);
  });
});
