import { describe, expect, it, beforeEach } from 'vitest';
import { EDUCATION_IDEAS, EducationIdeaSchema, MAJORS } from '../../src/data/educationIdeas';
import { TUTOR_PRESETS } from '../../src/data/tutorPresets';
import { TRANSLATE_PRESETS } from '../../src/data/translatePresets';
import { GENIE_SCENARIOS } from '../../src/data/genieScenarios';
import {
  LESSON_STORAGE_KEY,
  LessonInputSchema,
  TemplateGenerator,
  draftToMarkdown,
  loadLessonInput,
  saveLessonInput,
  type LessonInput,
} from '../../src/services/lessonDraft';

describe('전공별 교육 아이디어', () => {
  it('16개 전공 × 최소 4개(64개 이상), 모두 스키마 통과', () => {
    expect(MAJORS.length).toBeGreaterThanOrEqual(16);
    expect(EDUCATION_IDEAS.length).toBeGreaterThanOrEqual(64);
    for (const i of EDUCATION_IDEAS) expect(EducationIdeaSchema.safeParse(i).success, i.id).toBe(true);
    for (const m of MAJORS) expect(EDUCATION_IDEAS.filter((i) => i.major === m).length).toBeGreaterThanOrEqual(4);
  });
  it('id 중복 없음', () => {
    expect(new Set(EDUCATION_IDEAS.map((i) => i.id)).size).toBe(EDUCATION_IDEAS.length);
  });
  it('프리셋이 실제 존재하는 값을 가리킴', () => {
    for (const i of EDUCATION_IDEAS) {
      if (i.preset.tutorPresetId) expect(TUTOR_PRESETS.some((p) => p.id === i.preset.tutorPresetId), i.id).toBe(true);
      if (i.preset.translatePresetId) expect(TRANSLATE_PRESETS.some((p) => p.id === i.preset.translatePresetId), i.id).toBe(true);
      if (i.preset.genieScenarioId) expect(GENIE_SCENARIOS.some((p) => p.id === i.preset.genieScenarioId), i.id).toBe(true);
    }
  });
  it('간호·보건 사례는 가상임을 명시', () => {
    const nursing = EDUCATION_IDEAS.filter((i) => i.major.includes('간호'));
    expect(nursing.length).toBeGreaterThan(0);
    for (const i of nursing) expect(`${i.title}${i.summary}${i.caution}`).toMatch(/가상/);
  });
});

const input: LessonInput = {
  course: '철학의 이해',
  major: '철학·윤리',
  audience: '1-2학년',
  classSize: 30,
  minutes: 75,
  goals: ['사고실험으로 개념의 경계를 설명할 수 있다'],
  labs: ['live', 'decision'],
  assessment: 'rubric',
  ethicsChecked: ['consent'],
};

describe('수업안 빌더 (TemplateGenerator)', () => {
  beforeEach(() => localStorage.clear());
  it('시간 배분 합계가 수업 시간과 같다', () => {
    const d = new TemplateGenerator().generate(input);
    expect(d.sections.reduce((a, s) => a + s.minutes, 0)).toBe(75);
    expect(d.sections.filter((s) => s.phase === '전개').map((s) => s.lab)).toEqual(['live', 'decision']);
  });
  it('같은 입력이면 같은 결과(결정적)', () => {
    const g = new TemplateGenerator();
    expect(draftToMarkdown(g.generate(input))).toBe(draftToMarkdown(g.generate(input)));
  });
  it('아이디어를 고르면 해당 단계가 반영된다', () => {
    const d = new TemplateGenerator().generate({ ...input, labs: ['live'], ideaId: 'philosophy-2' });
    expect(d.title).toContain('반론을 던지는 토론 상대');
  });
  it('마크다운에 초안·추정치 안내 포함', () => {
    const md = draftToMarkdown(new TemplateGenerator().generate(input));
    expect(md).toContain('초안');
    expect(md).toContain('추정치');
    expect(md).toContain('[x] 학생에게');
  });
  it('입력 검증: 목표·API 필수', () => {
    expect(LessonInputSchema.safeParse({ ...input, goals: [] }).success).toBe(false);
    expect(LessonInputSchema.safeParse({ ...input, labs: [] }).success).toBe(false);
  });
  it('저장 시 스키마 밖 필드(예: 키)는 제거된다', () => {
    saveLessonInput({ ...input, apiKey: 'AIzaSyFAKEFAKEFAKE' } as LessonInput);
    const raw = localStorage.getItem(LESSON_STORAGE_KEY) ?? '';
    expect(raw).not.toContain('AIza');
    expect(raw).not.toContain('apiKey');
    expect(loadLessonInput()?.course).toBe('철학의 이해');
  });
});

import { PEDAGOGY } from '../../src/data/pedagogy';
describe('API별 교육적 활용 안내', () => {
  it('4개 API 모두 가치·이론·단계·모형·함정·성찰 질문을 갖춤', () => {
    for (const lab of ['genie', 'live', 'translate', 'decision'] as const) {
      const p = PEDAGOGY[lab];
      expect(p.headline.length).toBeGreaterThan(10);
      expect(p.values.length).toBeGreaterThanOrEqual(3);
      expect(p.theories.length).toBeGreaterThanOrEqual(2);
      expect(p.stages.length).toBeGreaterThanOrEqual(4);
      expect(p.models.length).toBeGreaterThanOrEqual(2);
      expect(p.pitfalls.length).toBeGreaterThanOrEqual(3);
      expect(p.reflection.length).toBeGreaterThanOrEqual(3);
    }
  });
});
