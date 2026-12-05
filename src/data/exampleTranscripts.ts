/**
 * 🔴 예시 모드용 가상 대화 — 사람이 미리 작성한 글이며 실제 AI 실행 결과가 아닙니다.
 */
import type { TranscriptEntry } from '../hooks/useRealtimeSession';

type Entry = Omit<TranscriptEntry, 'at'>;

export const LIVE_EXAMPLE_TRANSCRIPT: Entry[] = [
  { id: 1, role: 'system', text: '[예시] 소크라테스식 AI 튜터 · 교양 과학 · 입문', final: true },
  { id: 2, role: 'user', text: '광합성이 뭐예요?', final: true },
  { id: 3, role: 'ai', text: '좋은 질문이에요. 먼저 하나 여쭤볼게요. 식물은 동물처럼 밥을 먹지 않는데, 자라는 데 필요한 에너지는 어디서 얻을까요?', final: true },
  { id: 4, role: 'user', text: '음… 햇빛이요?', final: true },
  { id: 5, role: 'ai', text: '맞아요, 햇빛이 중요한 단서예요. 그런데 햇빛만으로 몸이 커질 수 있을까요? 식물의 몸을 이루는 재료는 무엇일지 생각해 볼까요?', final: true },
];

export const TRANSLATE_EXAMPLE_TRANSCRIPT: Entry[] = [
  { id: 1, role: 'system', text: '[예시] 한국어 → 영어 통역', final: true },
  { id: 2, role: 'user', text: '오늘은 수요와 공급의 기본 개념을 살펴보겠습니다.', final: true, languageCode: 'ko' },
  { id: 3, role: 'ai', text: "Today, we'll look at the basic concepts of supply and demand.", final: true, languageCode: 'en' },
  { id: 4, role: 'user', text: '과제는 다음 주 화요일까지 제출해 주세요.', final: true, languageCode: 'ko' },
  { id: 5, role: 'ai', text: 'Please submit the assignment by next Tuesday.', final: true, languageCode: 'en' },
];
