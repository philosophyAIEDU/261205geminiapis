# 보안·개인정보 설계 — 필로소피 AI 교육 LAB

## 1. API 키 처리 원칙

| 규칙 | 구현 | 검증 |
|---|---|---|
| 키는 브라우저 메모리(React 상태)에만 | `src/contexts/ApiKeyContext.tsx` | 단위: `policy.test.ts`(저장소 API 사용처 검사) / E2E: 저장소·쿠키·URL에 가짜 키 없음 |
| localStorage·sessionStorage·IndexedDB·쿠키·URL 금지 | 유일한 저장소 사용은 동의 기반 수업안 입력 저장(`lessonDraft.ts`, 키 필드 없음, 스키마 밖 필드 제거) | `content.test.ts`(키를 섞어 저장해도 제거됨) |
| 하드코딩·`VITE_` 환경변수 금지 | `.env*` gitignore | `policy.test.ts`, `scripts/check-secrets.mjs` |
| 전송은 POST 본문·헤더로만 | 함수 → Google: `x-goog-api-key` 헤더 / Decision 직접 모드: 헤더 + `credentials:'omit'` | `policy.test.ts`(`?key=` 금지), E2E(WS 주소에 키 없음) |
| 서버는 응답 후 키를 버림 | 함수 지역 변수만, 전역·캐시 없음 | 코드 검토 |
| 실시간 API는 임시 토큰 | Live/Translate: 1회 사용·12분 만료·새 세션 1분, Translate는 설정 고정(Live는 공식 예제처럼 고정 안 함) / Genie: 인터랙션 전용 토큰 5분 | 코드 검토, E2E(모의) |

## 2. 서버 함수(Netlify Functions)

- **로그**: `console.error("[함수] 코드 상태")` 한 곳뿐. 본문·헤더·키·입력 내용 기록 없음(`policy.test.ts`가 강제).
- **오류 메시지**: Google 오류 문구에서 키·`AIza…`·토큰 문자열을 지운 뒤(`scrub`) 300자 이내로 전달.
- **입력 검증**: Zod 스키마, 본문 5.5MB 상한(Netlify 6MB 한도 이하), 같은 출처(Origin) 요청만 허용 → 다른 사이트가 프록시로 악용 불가.
- **모델 고정**: 함수가 `model` 을 서버 상수로 덮어씀.
- **재시도 없음**, 타임아웃 15~50초.

## 3. 브라우저 보안 헤더 (`netlify.toml`)

- CSP: `default-src 'self'`, 스크립트는 자체 출처만, `connect-src` 는 자체 + `generativelanguage.googleapis.com`(https/wss)만. 글꼴만 `cdn.jsdelivr.net` 허용(Pretendard 웹폰트, 추적 기능 없음).
- `Permissions-Policy`: 마이크·카메라·화면 공유는 자체 출처만, 위치·결제 차단.
- `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, HSTS, `nosniff`.

## 4. 제3자 도구

- 분석·광고·오류 추적 SDK 없음(`policy.test.ts`가 `package.json`·`index.html` 검사).

## 5. 데이터·교육 윤리 장치

- 입력은 Google로 전송됨을 실험실마다 안내(무료 티어: 제품 개선 사용 가능 / 유료 티어: 사용 안 함).
- 음성 복제 미사용(프리셋 음성만). 성적 자동 확정·자동 전송 없음(교수님이 최종 점수 직접 입력).
- Genie·Live·Translate를 다른 API·가짜 영상·브라우저 TTS로 흉내 내지 않음. Decision 1을 generateContent로 대체하지 않으며 서술형 이유를 만들지 않음.
- 의료·간호·보건 예시는 모두 가상(테스트로 확인).
- 예시 결과는 "예시" 배지·점선 테두리로 실제 결과와 구분.

## 6. 자동 검사

```bash
npm run check:secrets   # src, netlify, public, dist, docs, scripts, tests 에서 키·비밀값 패턴 검사 + git 에 .env 포함 여부
npm test                # 정책 테스트 포함
```

## 7. 남은 위험(알려진 한계)

- 키는 브라우저 메모리에 있으므로, 브라우저 확장 프로그램·악성코드가 있는 PC에서는 노출될 수 있습니다. 공용 PC에서는 사용 후 "키 지우기" 후 탭을 닫도록 안내합니다.
- 실제 Google API로의 종단 간 검증은 아직 하지 못했습니다(→ TEST_REPORT.md).
