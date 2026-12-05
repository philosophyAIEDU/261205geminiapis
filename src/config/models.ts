/**
 * 🔴 모델 ID는 이 파일에만 존재합니다. (tests/unit/modelIds.test.ts 가 다른 파일을 검사합니다)
 * 모든 값은 공식 문서에서 2026-12-05에 확인했습니다. 출처는 capabilities.ts / docs/API_RESEARCH.md 참고.
 */
export const MODEL_IDS = {
  /** Genie 4 — Interactions API (v1beta). 출처: aistudio.google.com/docs/models/genie-4 */
  genie: 'genie-4',
  /** Gemini 4 Live — Live API (v1beta). 출처: aistudio.google.com/docs/models/gemini-4-live */
  live: 'gemini-4-live',
  /** Gemini 4 Live Translate — Live API + translationConfig. 출처: aistudio.google.com/docs/models/gemini-4-live-translate */
  translate: 'gemini-4-live-translate',
  /** Gemini Decision 1 — Decisions API (v1beta). 출처: aistudio.google.com/docs/models/gemini-decision-1 */
  decision: 'gemini-decision-1',
} as const;

export type LabId = keyof typeof MODEL_IDS;
export type ModelId = (typeof MODEL_IDS)[LabId];

export const LAB_IDS: LabId[] = ['genie', 'live', 'translate', 'decision'];

/** Live API 설정 메시지·토큰 고정에 쓰는 리소스 이름 형식 (`models/{model}`) */
export const modelResource = (lab: LabId): string => `models/${MODEL_IDS[lab]}`;

export const API_VERSION = 'v1beta' as const;
export const API_HOST = 'generativelanguage.googleapis.com';
export const REST_BASE = `https://${API_HOST}/${API_VERSION}`;

/**
 * 임시 토큰으로 접속하는 Live API WebSocket 주소.
 * 공식: "ephemeral tokens must either be passed in an access_token query parameter" (Ephemeral tokens 문서)
 * 공식 예제: gemini-live-ephemeral-tokens-websocket/frontend/geminilive.js
 */
export const LIVE_CONSTRAINED_WS_URL = `wss://${API_HOST}/ws/google.ai.generativelanguage.${API_VERSION}.GenerativeService.BidiGenerateContentConstrained`;
