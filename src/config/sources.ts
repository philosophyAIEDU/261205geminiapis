/**
 * 공식 문서 출처와 확인 날짜.
 * docs/API_RESEARCH.md 와 같은 내용을 코드로 둡니다. (두 곳을 함께 갱신하세요)
 */
export const CHECKED_AT = '2026-12-05';

export const SOURCES = {
  genieGuide: 'https://aistudio.google.com/docs/genie',
  genieModel: 'https://aistudio.google.com/docs/models/genie-4',
  liveOverview: 'https://aistudio.google.com/docs/live-api',
  liveModel: 'https://aistudio.google.com/docs/models/gemini-4-live',
  liveCapabilities: 'https://aistudio.google.com/docs/live-api/capabilities',
  liveSession: 'https://aistudio.google.com/docs/live-api/session-management',
  ephemeralTokens: 'https://aistudio.google.com/docs/live-api/ephemeral-tokens',
  translateGuide: 'https://aistudio.google.com/docs/live-api/live-translate',
  translateModel: 'https://aistudio.google.com/docs/models/gemini-4-live-translate',
  decisionsGuide: 'https://aistudio.google.com/docs/decisions-api',
  decisionModel: 'https://aistudio.google.com/docs/models/gemini-decision-1',
  pricing: 'https://aistudio.google.com/docs/pricing',
  rateLimits: 'https://aistudio.google.com/docs/rate-limits',
  terms: 'https://aistudio.google.com/docs/terms',
  apiKey: 'https://aistudio.google.com/docs/api-key',
  apiKeyConsole: 'https://aistudio.google.com/apikey',
  billing: 'https://aistudio.google.com/docs/billing',
  liveExamples: 'https://github.com/google-gemini/gemini-live-api-examples',
  sdk: 'https://github.com/googleapis/js-genai',
  netlifyFunctionsLimits: 'https://docs.netlify.com/build/functions/api/',
} as const;

export type SourceKey = keyof typeof SOURCES;
