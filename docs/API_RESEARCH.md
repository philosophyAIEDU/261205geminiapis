# API 조사 결과 (Phase 1)

- 조사일: **2026-12-05 (KST)**
- 조사 방법: 공식 문서(aistudio.google.com/docs — ai.google.dev는 이 주소로 리다이렉트됨), 공식 SDK `@google/genai` 3.7.0 소스·타입 정의(2026-12-03 배포), 공식 예제 저장소 `google-gemini/gemini-live-api-examples`(2026-12-02 커밋 `349692e`), Netlify 공식 문서
- 상태 표기: `VERIFIED`(공식 출처로 확인) / `UNVERIFIED`(확인 못 함) / `NOT_SUPPORTED`(공식 문서가 미지원이라고 명시)
- 코드 반영: `src/config/models.ts`, `capabilities.ts`, `pricing.ts`, `audio.ts`, `languages.ts`, `sources.ts`

> 프롬프트의 "사전 확인 정보"와 다른 점은 각 절의 **⚠️ 차이** 항목에 적었습니다.

---

## 0. 요약표

| 항목 | Genie 4 | Gemini 4 Live | Gemini 4 Live Translate | Gemini Decision 1 |
|---|---|---|---|---|
| 모델 ID | `genie-4` ✅ | `gemini-4-live` ✅ | `gemini-4-live-translate` ✅ | `gemini-decision-1` ✅ |
| API | Interactions API (v1beta) | Live API (v1beta) | Live API + `translationConfig` | Decisions API (v1beta) |
| 엔드포인트 | `POST /v1beta/interactions` → `POST /v1beta/interactions/{id}/auth_tokens` → `wss://…/v1beta/interactions/live` 또는 WebRTC | `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=…` | Live와 동일 | `POST https://generativelanguage.googleapis.com/v1beta/decisions` |
| 인증 | 서버: API 키(`x-goog-api-key`) / 브라우저: 인터랙션 전용 세션 토큰(`auth_tokens/…`) | 서버: API 키로 임시 토큰 발급 / 브라우저: 임시 토큰 | Live와 동일 | API 키(`x-goog-api-key`) |
| 임시 토큰 | ✅ `interactions.authTokens.create(id)` | ✅ `POST /v1beta/auth_tokens` (v1beta) | ✅ 같음 | ❌ (임시 토큰은 Live 전용) |
| 브라우저 직접 연결 | ✅ (WebRTC 권장) | ✅ (공식 권장 방식) | ✅ | ✅ CORS 허용 확인 |
| 무료 티어 | ❌ 유료 전용 | ✅ | ✅ | ✅ |
| 세션/요청 한도 | 세션 최대 120초, Tier1 동시 2세션·일 50회 | 오디오 15분/오디오+영상 2분(압축 없이), 연결 약 10분 | 같음 | 요청당 질문 1~1,000개, 컨텍스트 262,144 토큰, 무료 분당 200회 |
| 가격(유료 Standard) | 약 $0.10/초 | 오디오 입력 $0.005/분, 출력 $0.018/분 | 약 $0.0368/분 | 입력 1M 토큰당 $0.10, 출력 0 |

**Netlify 단독 배포 판정: ✅ 가능.** 네 API 모두 "서버는 짧은 HTTPS 요청(토큰 발급·인터랙션 생성·판단 요청)만, 실시간 스트림은 브라우저↔Google 직접 연결" 구조로 구현할 수 있습니다. Genie 4도 공식 문서가 "서버에서 인터랙션 생성 + 세션 토큰 발급 → 브라우저가 WebRTC로 직접 연결"을 권장하므로 Cloud Run이 필요 없습니다. (근거: §1, §5)

---

## 1. Genie 4

| # | 항목 | 값 | 상태 | 출처 |
|---|---|---|---|---|
| 1 | 모델 ID | `genie-4` | VERIFIED | https://aistudio.google.com/docs/models/genie-4 |
| 2 | 엔드포인트 | 서버: `interactions.create({ model: 'genie-4', api_version: 'v1beta' })` (REST `POST /v1beta/interactions`), `interactions.authTokens.create(interaction.id)` (REST `POST /v1beta/interactions/{id}/auth_tokens`) / 브라우저: `interactions.connect(id, { transport: 'webrtc' \| 'websocket' })`, WebSocket URL `wss://generativelanguage.googleapis.com/v1beta/interactions/live?auth_token=…` | VERIFIED | https://aistudio.google.com/docs/genie , SDK `src/_interactions_websocket.ts` |
| 3 | SDK | `@google/genai` 3.7.0 — `interactions.create/connect/authTokens` 존재 (Live Interactions는 "experimental" 표기) | VERIFIED | npm `@google/genai@3.7.0`, CHANGELOG 3.5.0 |
| 4 | 요청 구조 | 클라이언트 이벤트: `world_setup`(`world_prompt: {text}`, 선택 `reference_image: {mime_type, data}` — world_prompt와 형제 필드), `user_action`(`action`: `key_down`/`key_up`/`key_click`, `input`: `key_w`·`key_a`·`key_s`·`key_d`·`arrow_up`·`arrow_down`·`arrow_left`·`arrow_right`), `input`(`content: [{type:'text', text}]`), `interaction.complete`, `interaction.cancel` | VERIFIED | https://aistudio.google.com/docs/genie#event-protocol |
| 5 | 입출력 | 입력: 텍스트, 16:9 참조 이미지 1장, 키 입력 / 출력: 1280×720, 16:9, 24fps 영상 + 48kHz 스테레오 오디오 | VERIFIED | 모델 페이지 |
| 6 | 스트리밍 | WebRTC: RTP 영상 + Opus 오디오 트랙을 `<video>`에 직접 연결, 제어 이벤트는 SCTP 데이터 채널 / WebSocket: `step.delta` 이벤트에 base64 JPEG 프레임과 48kHz Int16 스테레오 PCM | VERIFIED | https://aistudio.google.com/docs/genie#transports |
| 7 | 인증 | 서버 API 키로 인터랙션 생성 후 `auth_tokens/…` 세션 토큰을 브라우저에 전달 | VERIFIED | Genie 가이드 Quickstart |
| 8 | 무료/유료 | 유료 티어 전용(무료 티어 미지원, Batch/Flex/Priority 미지원) | VERIFIED | https://aistudio.google.com/docs/pricing#genie-4 |
| 9 | 지역 | 미국·서유럽·일본 데이터센터. 한국(동아시아)은 RTT 150ms 미만 권역에 포함 | VERIFIED | Genie 가이드 callout |
| 10 | 한도 | 세션 최대 120초(45~90초가 가장 안정적). Tier1: 동시 2세션·일 50회, Tier2: 5·250, Tier3: 10·1,000. 세션 중 `user_action`/`input`은 별도 할당량 미소모 | VERIFIED | 모델 페이지, https://aistudio.google.com/docs/rate-limits#genie-4 |
| 11 | 브라우저 직접 | 가능 (WebRTC 권장) | VERIFIED | Genie 가이드 |
| 12 | 임시 토큰 | 인터랙션 단위 세션 토큰, `expire_time` 지정 가능, v1beta | VERIFIED | SDK 타입 `InteractionAuthTokenCreateParams` |

추가 확인 사항
- 첫 프레임까지 약 5~9초, 키 입력 반응 0.2~0.5초, 텍스트 지시 반영 1~2초.
- 텍스트 지시는 **150ms 간격 10회 반복 전송**을 권장, 상충하는 지시 전 약 2초 쿨다운.
- `key_e`, `space`는 스키마상 허용되지만 내장 동작이 없음 → 이 사이트는 사용하지 않음.
- **탭을 닫거나 연결을 끊어도(detach) 서버 생성·과금이 즉시 멈추지 않음 → 반드시 `complete()` 호출.** 이 사이트는 종료 버튼·타이머 만료·페이지 이탈 시 `complete()`를 먼저 보냅니다.
- WebRTC 데이터 채널 64KB 한도 → 참조 이미지는 1280×720(또는 640×360) JPEG 48KB 이하로 압축.
- 실존 인물·유명인·저작권 브랜드가 포함된 프롬프트/이미지는 차단되거나 세션이 중단될 수 있음.
- 비용: 프레임당 240 출력 토큰 × 24fps = 초당 5,760 토큰 × $17.50/1M = **약 $0.10/초(약 $6.05/분)**.

⚠️ 차이: 프롬프트의 "모델 ID `models/genie-4`" → 공식 예제는 `'genie-4'`를 사용. 세션 120초 제한은 보도가 아니라 공식 모델 페이지에서 확인됨.

## 2. Gemini 4 Live

| # | 항목 | 값 | 상태 | 출처 |
|---|---|---|---|---|
| 1 | 모델 ID | `gemini-4-live` (Stable, 2026년 12월) | VERIFIED | https://aistudio.google.com/docs/models/gemini-4-live |
| 2 | 엔드포인트 | `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token={임시토큰}` | VERIFIED | Ephemeral tokens 문서("access_token query parameter"), 공식 예제 `geminilive.js` |
| 3 | SDK | `ai.live.connect`, `ai.authTokens.create` (v1beta) | VERIFIED | https://aistudio.google.com/docs/live-api/ephemeral-tokens |
| 4 | 요청 구조 | 첫 메시지 `setup`(`model`, `generationConfig.responseModalities/speechConfig/thinkingConfig`, `systemInstruction`, `inputAudioTranscription`, `outputAudioTranscription`, `proactivity.proactiveVideo`, `realtimeInputConfig`) → `realtimeInput.audio/video/text` → 서버 `setupComplete`, `serverContent.modelTurn.parts[].inlineData`, `inputTranscription`, `outputTranscription`, `interrupted`, `turnComplete`, `interactionStatus` | VERIFIED | 공식 예제 `geminilive.js` |
| 5 | 입출력 | 입력: 16-bit PCM 16kHz LE 오디오, JPEG 이미지(초당 1장 이하), 텍스트 / 출력: 16-bit PCM 24kHz LE 오디오(또는 텍스트) | VERIFIED | https://aistudio.google.com/docs/live-api#technical-specifications |
| 6 | 스트리밍 | 상태 유지 WebSocket(WSS) | VERIFIED | 같음 |
| 7 | 인증 | 임시 토큰(서버 발급) 권장 | VERIFIED | Live API 개요 |
| 8 | 무료/유료 | 무료 티어 있음 / 유료: 오디오 입력 $3.00/1M($0.005/분), 오디오 출력 $12.00/1M($0.018/분) | VERIFIED | https://aistudio.google.com/docs/pricing#gemini-4-live |
| 9 | 지역 | 별도 제한 명시 없음 | UNVERIFIED | — |
| 10 | 한도 | 압축 없이 오디오 전용 15분, 오디오+영상 2분, 연결 수명 약 10분(GoAway 후 재연결). 무료 TPM 65,000 | VERIFIED | https://aistudio.google.com/docs/live-api/session-management , rate-limits |
| 11 | 브라우저 직접 | 가능 (client-to-server 방식) | VERIFIED | Live API 개요 |
| 12 | 임시 토큰 | v1beta 지원(`POST /v1beta/auth_tokens`), 기본 새 세션 시작 1분·메시지 30분, `uses: 1`, `bidiGenerateContentSetup`로 설정 고정 가능 | VERIFIED | Ephemeral tokens 문서 |

기능
- 사고 수준: 생략 또는 `MINIMAL`(기본·가장 빠름), `LOW`/`MEDIUM`/`HIGH`(배경 추론, `interactionStatus` 추적) — VERIFIED
- Proactive audio는 항상 켜짐(끌 수 없음), Proactive Video는 `proactivity: { proactiveVideo: true }` — VERIFIED
- 음성: 2,000개 이상 프리셋. 공식 예제 빠른 선택: `Fola`(기본), `Puck`, `Charon`, `Kore`, `Fenrir`, `Aoede`. 목록 API `GET /v1beta/voices?type=prebuilt` — VERIFIED
- 음성 복제(Tier3 전용 `voice_…`)는 공식 지원되지만 **이 사이트는 프롬프트 규칙에 따라 넣지 않음.**

⚠️ 차이: 블로그에 없던 모델 ID가 공식 문서에서 `gemini-4-live`로 확인됨. 임시 토큰은 이전 세대의 v1alpha가 아니라 **v1beta**.

## 3. Gemini 4 Live Translate

| # | 항목 | 값 | 상태 | 출처 |
|---|---|---|---|---|
| 1 | 모델 ID | `gemini-4-live-translate` | VERIFIED | https://aistudio.google.com/docs/models/gemini-4-live-translate |
| 2 | 엔드포인트 | Live와 동일(WSS) | VERIFIED | https://aistudio.google.com/docs/live-api/live-translate |
| 3 | SDK | `ai.live.connect` + `translationConfig` | VERIFIED | 같음 |
| 4 | 요청 구조 | `setup.generationConfig.translationConfig: { targetLanguageCode, echoTargetLanguage }`, `setup.inputAudioTranscription: {}`, `setup.outputAudioTranscription: {}`, 선택 `generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName`, 선택 `systemInstruction` | VERIFIED | 같음 |
| 5 | 입출력 | 입력: 오디오만(16kHz PCM mono, 100ms 청크) / 출력: 24kHz PCM 번역 음성 + 원문·번역 자막(`languageCode` 포함) | VERIFIED | 같음 |
| 6 | 스트리밍 | WSS, 턴 없이 연속 스트림 처리 | VERIFIED | 같음 |
| 7 | 인증 | 임시 토큰(v1beta), 번역 설정 고정 가능 | VERIFIED | 같음 |
| 8 | 무료/유료 | 무료 티어 있음 / 유료 약 $0.0368/분 | VERIFIED | https://aistudio.google.com/docs/pricing#gemini-4-live-translate |
| 9 | 지역 | 명시 없음 | UNVERIFIED | — |
| 10 | 한도 | Live API 세션 한도 적용, 무료 TPM 20,000 | VERIFIED | rate-limits |
| 11 | 브라우저 직접 | 가능 | VERIFIED | 같음 |
| 12 | 임시 토큰 | v1beta 필수 | VERIFIED | 같음 |

- 지원 언어 78개(BCP-47) → `src/config/languages.ts`. 한국어 `ko`, 영어 `en`, 중국어 간체 `zh-Hans`·번체 `zh-Hant`, 일본어 `ja`, 베트남어 `vi`.
- `targetLanguageCode` 기본값 `"en"`, `echoTargetLanguage` 기본값 `false`.
- **원본 언어는 자동 감지**(원본 언어 설정 필드 없음). **양방향 단일 세션은 지원하지 않음** → 기본 "방향 전환" 방식으로 구현.
- 음성 미지정 시 화자 목소리를 흉내 내는 "즉시 음성 복제(instant voice replication)"가 기본 → 이 사이트는 음성 복제 금지 규칙에 따라 **항상 프리셋 음성을 지정**합니다.

⚠️ 차이: 프롬프트는 "시스템 지시문 미지원 예상"이었으나 **4세대는 번역 안내용 시스템 지시문(용어집·격식·화자 맥락)을 세션 시작 시 1회 지원**합니다. 단, 번역 외 작업 지시·출력 형식 변경은 무시될 수 있음. 텍스트 입력은 여전히 미지원.

## 4. Gemini Decision 1

| # | 항목 | 값 | 상태 | 출처 |
|---|---|---|---|---|
| 1 | 모델 ID | `gemini-decision-1` | VERIFIED | https://aistudio.google.com/docs/models/gemini-decision-1 |
| 2 | 엔드포인트 | `POST https://generativelanguage.googleapis.com/v1beta/decisions` | VERIFIED | https://aistudio.google.com/docs/decisions-api |
| 3 | SDK | `client.decisions.create(...)` (SDK 3.2 이상). ⚠️ SDK 기본 재시도: 408/409/429/5XX에 최대 4회 자동 재시도 → 이 사이트는 SDK 대신 REST `fetch`를 써서 자동 재시도를 막음 | VERIFIED | SDK `index.mjs` `decisionsCreate` |
| 4 | 요청 | `{ model, input, questions: { [key]: Question } }` — `noul`: `{type, instructions, criteria?: {true_description, false_description}}` / `choice`: `{type, instructions, criteria: {옵션ID: 설명}}` / `score`: `{type, instructions, criteria: string[] (낮음→높음)}` | VERIFIED | Decisions 문서 Request reference |
| 4 | 응답 | `{ answers: { [key]: Answer }, usage }` — `noul`: `{type, noul(0.01~0.99), confidence}` / `choice`: `{type, choice, probabilities, confidence}` / `score`: `{type, score(기댓값), probabilities(0부터 수준 인덱스), legend, confidence}`. 차단 시 HTTP 400 + `error.code`(`safety` 등) | VERIFIED | 같음 + SDK 타입 |
| 5 | 입력 형식 | 텍스트·이미지·오디오·영상·PDF 블록(`{type, data(base64) 또는 uri, mime_type}`), 인라인 요청당 100MB(PDF 50MB), 외부 URL 15MB | VERIFIED | Decisions 문서 Input |
| 6 | 스트리밍 | 없음(요청-응답) | VERIFIED | — |
| 7 | 인증 | `x-goog-api-key` | VERIFIED | REST 예제 |
| 8 | 무료/유료 | 무료 티어 있음 / 유료: 입력 1M 토큰당 $0.10, 출력 0 | VERIFIED | https://aistudio.google.com/docs/pricing#gemini-decision |
| 9 | 지역 | Gemini Developer API(v1beta) 전용 | VERIFIED | Limitations |
| 10 | 한도 | 질문 1~1,000개, 선택지 2~255, 수준 2~255(2~10 권장), 질문 키 `[A-Za-z0-9_-]{1,64}`, 컨텍스트 262,144 토큰. 무료: 분당 200회·분당 50,000 토큰·일 10,000회 | VERIFIED | Limits, rate-limits |
| 11 | 브라우저 직접(CORS) | `OPTIONS /v1beta/decisions` 사전 요청에 `access-control-allow-origin`, `access-control-allow-headers: content-type,x-goog-api-key` 응답 확인 | VERIFIED(직접 측정) | 2026-12-05 측정 |
| 12 | 임시 토큰 | 미지원(Live 전용) | NOT_SUPPORTED | Ephemeral tokens 문서 |

⚠️ 차이(중요):
- 프롬프트 데이터 모델의 `options`/`levels` → 공식 필드는 둘 다 **`criteria`** (choice는 객체, score는 문자열 배열). 사이트 내부 타입은 교수님용 편집 편의를 유지하되 API 전송 시 공식 형식으로 변환합니다(`src/services/decisionService.ts`).
- score 응답의 `score`는 **기댓값**이고, 수준은 0부터 시작하는 인덱스입니다. 프롬프트 규칙대로 "확률이 가장 높은 수준"을 기본 점수로, `score`(기댓값)는 참고값으로 표시합니다.
- 선택지 키는 API가 **알파벳순으로 정렬**합니다. "기타"는 `other` 같은 비위치형 키를 사용합니다.
- 모델은 질문 키를 보지 못하므로 지시문에 질문 전체를 써야 합니다.

## 5. Netlify 배포 판정

| 항목 | 값 | 출처 |
|---|---|---|
| 동기 함수 실행 제한 | 60초 (변경 불가) | https://docs.netlify.com/build/functions/api/ |
| 버퍼 요청·응답 크기 | 6MB | 같음 |
| 기본 리전 | cmh (US East, Ohio) | 같음 |

- 토큰 발급(수백 ms), Genie 인터랙션 생성, Decision 1 요청은 모두 60초 안에 끝나는 짧은 요청 → Functions로 처리.
- 실시간 스트림(Live/Translate/Genie)은 브라우저↔Google 직접 연결 → Functions가 WebSocket을 중계할 필요 없음.
- Function 경유 Decision 요청은 6MB 한도 → 파일 업로드는 **4MB**(base64 33% 증가 고려)로 제한하고, 더 큰 파일은 사용자가 "브라우저에서 Google로 직접 호출"을 선택하면 처리(CORS 확인됨, 공식 인라인 한도 100MB/PDF 50MB 이하로 사이트에서는 20MB 제한).
- **결론: Cloud Run 불필요.** `server/README.md`에 향후 확장(다수 학생 통역 방송 등) 방법만 기록.

## 6. 데이터 처리 조건 (공식 약관)

출처: https://aistudio.google.com/docs/terms (2026-12-05 확인)
- **무료(Unpaid) 서비스**: 제출 콘텐츠와 응답을 Google 제품·머신러닝 개선에 사용, 사람 검토자가 읽을 수 있음. "민감·기밀·개인 정보를 제출하지 마세요."
- **유료(Paid) 서비스**(결제 계정이 연결된 Cloud 프로젝트): 프롬프트·응답을 제품 개선에 사용하지 않음. 금지 정책 위반 감지 목적으로 제한 기간 기록.
- 임상 진료·의료 조언 용도 사용 금지 → 간호·보건 사례는 가상 시나리오로 한정.
- EEA·스위스·영국 사용자에게 제공할 때는 유료 서비스를 사용해야 함.
- SynthID 워터마크: 이번에 확인한 문서에서 찾지 못함 → `UNVERIFIED` ("공식 약관 확인 필요").

## 7. API 키 형식

- 2026-05-28부터 AI Studio의 새 키는 "인증 키(authorization key)"로 생성, 제한 없는 표준 키는 거부됨(https://aistudio.google.com/docs/api-key).
- 공식 문서에 키 문자열 접두사·길이가 명시되어 있지 않음 → 형식 검사는 길이(20~256)와 허용 문자(`A-Za-z0-9._-`)만 확인하고, "형식이 맞아도 유효한 키라는 뜻은 아님"을 안내. 유출 검사 스크립트는 기존 `AIza…` 패턴과 일반 고엔트로피 토큰 패턴을 함께 검사.

## 8. 확인하지 못한 항목 (UNVERIFIED)

- Live·Translate의 지역 제한
- SynthID 워터마크 포함 여부
- 실제 키로 호출했을 때의 응답(이 환경에 사용자 키가 없어 실제 호출 검증은 하지 않음) → TEST_REPORT.md에 "🔑 사용자 키 입력 후 검증 필요"로 표기

## 출시일 (2026-12-05 확인)

출처: Google 공식 변경 내역 https://aistudio.google.com/docs/changelog
(모델 문서의 "Latest update" 월은 출시일이 아니라 최종 업데이트이므로 사용하지 않음)

| API | 출시일 | 변경 내역 문구 |
|---|---|---|
| Gemini Decision 1 (Decisions API) | 2026-11-11 | "Released Gemini Decision 1 … and the Decisions API" |
| Genie 4 (Interactions API) | 2026-11-19 | "Genie 4 (`genie-4`) generally available (GA)" |
| Gemini 4 Live | 2026-12-02 | "Released Gemini 4 Live" |
| Gemini 4 Live Translate | 2026-12-02 | "Released Gemini 4 Live Translate" |
