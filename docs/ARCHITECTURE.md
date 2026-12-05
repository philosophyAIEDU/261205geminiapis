# 아키텍처 — 필로소피 AI 교육 LAB

> 기준일 2026-12-05. API 세부 근거는 [API_RESEARCH.md](./API_RESEARCH.md) 참고.

## 1. 전체 구조

```
브라우저 (React SPA, Vite 빌드)                       Netlify Functions (서버리스)            Google Gemini API (v1beta)
┌──────────────────────────────────┐   POST(키는 본문)   ┌────────────────────────┐   x-goog-api-key   ┌──────────────────────────┐
│ ApiKeyContext (키: 메모리만)      │ ─────────────────▶ │ /api/check-key          │ ─────────────────▶ │ GET  /models/{model}      │
│                                  │                     │ /api/token              │ ─────────────────▶ │ POST /auth_tokens         │
│                                  │                     │                         │                    │ POST /interactions (+토큰)│
│                                  │                     │ /api/decisions          │ ─────────────────▶ │ POST /decisions           │
│                                  │ ◀───── 임시 토큰 ── └────────────────────────┘                    │                          │
│ Live·Translate: WebSocket ───────┼──── access_token=임시토큰 ───────────────────────────────────────▶ │ BidiGenerateContent...    │
│ Genie: SDK interactions.connect ─┼──── 세션 토큰(WebRTC → 실패 시 WebSocket 1회) ─────────────────────▶ │ Interactions live         │
│ Decision 직접 모드(선택) ─────────┼──── x-goog-api-key 헤더 ──────────────────────────────────────────▶ │ POST /decisions           │
└──────────────────────────────────┘                                                                    └──────────────────────────┘
```

- **실시간 API(Live·Translate·Genie)**: 서버가 키로 *임시 토큰*만 발급하고, 브라우저가 토큰으로 Google에 직접 연결합니다. 음성·영상 스트림은 우리 서버를 거치지 않습니다.
- **Decision 1**: 기본은 `/api/decisions` 프록시(요청 1건 = 입력 1개). 교수님이 고르면 브라우저 직접 호출(20MB까지 파일 허용, 프록시는 Netlify 본문 한도 때문에 4MB).

## 2. 폴더

| 경로 | 역할 |
|---|---|
| `src/config/` | `models.ts`(🔴 모델 ID 유일 위치), `capabilities.ts`(VERIFIED/UNVERIFIED/NOT_SUPPORTED), `pricing.ts`, `sources.ts`, `languages.ts`(78개), `audio.ts`, `designTokens.ts` |
| `src/contexts/` | `ApiKeyContext`(키 메모리 보관·검증 상태), `SettingsContext`(시간·요청 상한, 큰 글자, 확인창) |
| `src/services/` | `authService`(토큰 요청), `realtimeSession`(Live/Translate WebSocket), `audioIO`(마이크·재생·카메라 프레임), `liveSetup`(setup 메시지 생성 — 서버·브라우저 공용), `genieService`, `decisionService`, `lessonDraft`(수업안 생성기) |
| `src/hooks/` | `useRealtimeSession`, `useDecisionRun`, `useConfirmRun`(비용 확인창) |
| `src/data/` | 실험실 설명(`labs.ts`), 교육적 활용(`pedagogy.ts`), 전공별 사례(`educationIdeas/`, 16개 파일), 프리셋·시나리오·가상 자료 |
| `src/mocks/` | 예시 모드 전용 모의 결과 (🔴 services·netlify 에서 import 금지 — 테스트로 강제) |
| `src/components/` | `lab/`(LabShell·ApiExplainer·EducationalUses·ApiKeyPanel·EthicsPanel·UsageBar), `audio/`, `decision/`, `charts/`, `common/`, `layout/` |
| `public/worklets/` | AudioWorklet(마이크 캡처, 24kHz 재생) |
| `netlify/functions/` | `check-key`, `token`, `decisions`, `_shared/`(검증·같은 출처 확인·안전 로그·키 지우기) |
| `tests/unit`, `tests/e2e` | Vitest + RTL / Playwright + axe |

## 3. 핵심 설계 결정

1. **키는 React 상태에만** — 새로고침하면 사라짐. 저장소·URL·쿠키 사용 금지(정책 테스트가 소스 전체를 검사).
2. **임시 토큰** — Translate 토큰은 공식 번역 문서대로 서버에서 `setup`(모델·번역 설정)을 고정해 발급. Live 토큰은 공식 예제(gemini-live-ephemeral-tokens-websocket)처럼 고정하지 않고(1회 사용·새 세션 1분·12분 만료), 서버가 만든 `setup`을 브라우저가 첫 메시지로 보냄. 실제 연결에서 설정 전체 고정 토큰이 1011(서버 오류)로 끊긴 사례가 있어 2026-12-05 변경.
3. **재시도 없음** — SDK 재시도 1회(=재시도 없음), Genie는 WebRTC 실패 시 WebSocket으로 *한 번만* 전환. CSV 실패 행은 교수님이 "실패한 행만 다시"를 눌러야 재요청.
4. **확인 후 실행** — 유료 호출 전 `useConfirmRun` 이 보낼 내용·예상 비용을 보여 줌(설정에서 끌 수 있음).
5. **예시 모드 분리** — `src/mocks` 의 결정적 모의 결과, 화면에 항상 "예시" 배지·점선 테두리. Genie는 가짜 영상 대신 정지 안내 그림.
6. **미확인 기능 비활성화** — `capabilities.ts` 상태가 `VERIFIED` 가 아니면 UI를 끔.
7. **프리셋은 Router state** — `/ideas` → 실험실 이동 시 URL 쿼리에 아무것도 싣지 않음.
8. **수업안 생성기 교체 가능** — `LessonDraftGenerator` 인터페이스, 현재 구현은 API를 호출하지 않는 `TemplateGenerator`.

## 4. 데이터 흐름 예 — Live 세션

1. 교수님 "대화 시작" → 확인창 → `POST /api/token {apiKey, lab:'live', options}`
2. 함수: `buildLiveSetup(options)` → `POST /v1beta/auth_tokens`(uses 1, 만료 12분, 새 세션 1분) → `{token, setup}` 반환, 키는 버림
3. 브라우저: `wss://…BidiGenerateContentConstrained?access_token=…` 연결 → `{setup}` 전송 → `setupComplete`
4. 마이크 16kHz PCM(100ms 단위) `realtimeInput.audio`, 카메라·화면 JPEG ≤1fps `realtimeInput.video`
5. 서버 메시지: 24kHz PCM 재생, 입력·출력 자막, `interrupted` 시 재생 중단, `goAway` 시 남은 시간 안내
6. 타이머(설정 기본 60초, 공식 상한까지 연장 가능) 또는 "세션 종료" → 소켓·마이크·카메라 정리
