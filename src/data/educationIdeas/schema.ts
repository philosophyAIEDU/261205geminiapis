import { z } from 'zod';

export const EducationIdeaSchema = z.object({
  id: z.string().regex(/^[a-z]+-\d+$/),
  major: z.string().min(1),
  lab: z.enum(['genie', 'live', 'translate', 'decision']),
  title: z.string().min(2).max(60),
  summary: z.string().min(10).max(200),
  steps: z.array(z.string().min(2)).min(3).max(6),
  outcome: z.string().min(2),
  caution: z.string().min(2),
  preset: z.object({
    decisionTab: z.enum(['rubric', 'research', 'questions', 'csv', 'file', 'custom']).optional(),
    tutorPresetId: z.string().optional(),
    translatePresetId: z.string().optional(),
    genieScenarioId: z.string().optional(),
  }),
});
export type EducationIdea = z.infer<typeof EducationIdeaSchema>;
