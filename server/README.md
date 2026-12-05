# 서버 함수 안내 (Netlify Functions)

실제 코드는 [`netlify/functions/`](../netlify/functions)에 있습니다. 이 폴더는 설명용입니다.

| 경로 | 하는 일 | Google 호출 | 비용 |
|---|---|---|---|
| `POST /api/check-key` `{apiKey}` | 키 연결·모델별 접근 확인 | `GET /v1beta/models/{model}` × 4 | 없음(모델 정보 조회) |
| `POST /api/token` `{apiKey, lab:'live'|'translate', options}` | 설정을 고정한 임시 토큰 발급 | `POST /v1beta/auth_tokens` | 없음(토큰 발급) |
| `POST /api/token` `{apiKey, lab:'genie'}` | 인터랙션 생성 + 세션 토큰 발급 | `POST /v1beta/interactions`, `POST /v1beta/interactions/{id}/auth_tokens` | 세션 연결 후 과금 |
| `POST /api/decisions` `{apiKey, request}` | Decision 1 판단 1건 | `POST /v1beta/decisions` | 입력 토큰 |

## 공통 규칙 (`_shared/`)

- `http.ts`: Zod 검증, 5.5MB 본문 상한, 같은 출처 요청만, 오류 응답 `{error:{code,status,message}}`, 안전 로그(`[함수] 코드 상태`만)
- `google.ts`: `x-goog-api-key` 헤더로 호출, 타임아웃, 재시도 없음, 오류 문구에서 키·토큰 지우기(`scrub`)
- 🔴 키는 요청 처리 동안 지역 변수에만 있고, 응답 후 사라집니다. 저장·로그·캐시 없음.
- 🔴 모델 ID는 `src/config/models.ts` 에서만 가져옵니다.
