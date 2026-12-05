/** 전공별 교육 활용 아이디어 (16개 전공 × 4 = 64개) — 전공별 파일로 분리, 테스트에서 Zod 검증 */
import { KOREAN_IDEAS } from './korean';
import { LANGUAGE_IDEAS } from './language';
import { HISTORY_IDEAS } from './history';
import { PHILOSOPHY_IDEAS } from './philosophy';
import { EDUCATION_MAJOR_IDEAS } from './education';
import { BUSINESS_IDEAS } from './business';
import { ECONOMICS_IDEAS } from './economics';
import { LAW_IDEAS } from './law';
import { SOCIALWORK_IDEAS } from './socialwork';
import { PSYCHOLOGY_IDEAS } from './psychology';
import { NURSING_IDEAS } from './nursing';
import { COMPUTER_IDEAS } from './computer';
import { ARCHITECTURE_IDEAS } from './architecture';
import { BIOLOGY_IDEAS } from './biology';
import { PHYSICS_IDEAS } from './physics';
import { ARTS_IDEAS } from './arts';
import type { EducationIdea } from './schema';

export type { EducationIdea } from './schema';
export { EducationIdeaSchema } from './schema';

export const EDUCATION_IDEAS: EducationIdea[] = [
  ...KOREAN_IDEAS,
  ...LANGUAGE_IDEAS,
  ...HISTORY_IDEAS,
  ...PHILOSOPHY_IDEAS,
  ...EDUCATION_MAJOR_IDEAS,
  ...BUSINESS_IDEAS,
  ...ECONOMICS_IDEAS,
  ...LAW_IDEAS,
  ...SOCIALWORK_IDEAS,
  ...PSYCHOLOGY_IDEAS,
  ...NURSING_IDEAS,
  ...COMPUTER_IDEAS,
  ...ARCHITECTURE_IDEAS,
  ...BIOLOGY_IDEAS,
  ...PHYSICS_IDEAS,
  ...ARTS_IDEAS,
];

export const MAJORS: string[] = [...new Set(EDUCATION_IDEAS.map((i) => i.major))];
