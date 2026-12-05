# 테스트 보고서

> 실행일 2026-12-05 · Node 22 · Vitest(jsdom) · Playwright 1.63 + Chromium(헤드리스) · @axe-core/playwright

## 0. 한눈에 — 검증 상태 구분

| 구분 | 뜻 | 해당 항목 |
|---|---|---|
| ✅ **자동 테스트 통과** | 이 저장소의 단위·E2E 테스트로 확인 | 아래 §1·§2 전체 |
| 🟡 **모의(mock) 환경에서만 확인** | `/api/*` 응답과 Google WebSocket을 테스트가 가로채 가짜 응답을 준 상태에서 화면·프로토콜 흐름 확인 | 4개 실험실 실제 모드 흐름, 키 미노출 |
| ⛔ **실제 API 미검증** | 실제 Gemini API 키로 Google 서버와 통신해 본 적 없음 | Genie 4·Live·Translate·Decision 1의 실제 응답, 실제 음질·지연, 실제 비용 |

🔴 **이 프로젝트는 실제 Google API로 "테스트 완료"되지 않았습니다.** 개발 환경에 API 키가 없어, 공식 문서·공식 SDK·공식 예제에 맞춰 구현하고 모의 응답으로 흐름만 검증했습니다. 배포 후 DEPLOYMENT.md §6 체크리스트로 실제 키 검증이 필요합니다.

## 1. 단위 테스트 (Vitest) — 92개 통과

```bash
npm test
```

| 파일 | 개수 | 내용 |
|---|---:|---|
| `decision.test.ts` | 20 | 질문 스키마·요청 변환(선택지 키 정렬), 응답 Zod 검증, 점수 계산(최빈·기대값·검토 필요), 모의 결과 결정성 |
| `realtime.test.ts` | 15 | PCM 변환·리샘플·청크, 서버 메시지 분배, 자막 병합, setup 메시지 생성 |
| `translate.test.ts` | 4 | 용어집 파싱, 번역 지시문 길이 제한, 언어 78개 |
| `genie.test.ts` | 3 | 시나리오 6종 프롬프트 경고 없음, 실존 인물·브랜드 경고, 공식 키 8개 매핑 |
| `csv.test.ts` | 6 | UTF-8/EUC-KR 판별, 파싱, 수식 주입 방지 내보내기, 동시성 2 풀·취소 |
| `content.test.ts` | 11 | 16개 전공 × 4 = 64개 사례 스키마, 프리셋 실재, 간호 사례 "가상" 명시, 수업안 시간 합계·결정성·저장 시 키 제거, 교육적 활용 안내 완비 |
| `errorMapper.test.ts` | 5 | HTTP·미디어·WebSocket 오류 → 한국어 안내 |
| `policy.test.ts` | 28 | 색 대비 19쌍 ≥ 4.5:1, 모델 ID는 `models.ts`에만, services·netlify가 mocks를 import 안 함, 저장소 API 사용처 제한, `VITE_*KEY`·`AIza…`·`?key=` 없음, 함수 로그 한 곳(코드·상태만), 분석 SDK 없음 |

## 2. E2E (Playwright) — 72개 통과 (데스크톱 1280 · 태블릿 768 · 모바일 Pixel 7)

```bash
npm run test:e2e
```

| 파일 | 뷰포트 | 내용 |
|---|---|---|
| `routes.spec.ts` | 3종 | 10개 경로 렌더링·제목, 가로 넘침 없음, 콘솔 오류 없음, 404, 푸터 브랜드 정보(링크·이메일·슬로건) |
| `a11y.spec.ts` | 3종 | 10개 경로 axe WCAG 2.1 A/AA 위반 0건 |
| `labs.spec.ts` | 데스크톱 | 예시 모드 배지·예시 결과 표시 / Decision 실제 모드(🟡모의): 키는 본문으로만, URL·저장소에 없음 / Live(🟡모의 WebSocket): 임시 토큰으로 연결, WS 주소에 키 없음, setup 전송, 마이크 오디오 전송, 자막 수신, 종료 / Genie 예시 모드는 정지 안내 그림만 / 사례 → 실험실 프리셋이 Router state로 전달 / 수업안 빌더 5단계·검증·동의 전 저장 안 함 |

### 발견·수정한 문제
- `/compare` 비교표의 가로 스크롤 영역이 키보드로 접근되지 않음(axe `scrollable-region-focusable`) → `tabIndex=0`, `role=region`, 이름 부여.
- `/guide#pedagogy` 링크가 레이아웃의 "맨 위로 스크롤"에 덮여 이동하지 않음 → 해시가 있으면 맨 위 이동 생략.

## 3. 개발 중 수동(헤드리스) 확인 — 🟡 모의

Phase 3~6에서 가짜 미디어 장치(`--use-fake-device-for-media-stream`)와 `routeWebSocket` 으로 확인한 내용:

- **Live**: 오디오 청크 연속 전송, 카메라 프레임 ≤ 1fps, 텍스트 입력, 출력 오디오 재생, 종료 시 카메라·마이크 정리
- **Translate**: 방향 전환 시 기존 세션 종료 후 반대 방향 토큰 새로 발급, 교실 전체 화면 자막
- **Genie**: WebRTC 1회 시도 → 실패 시 WebSocket 1회 전환(재시도 없음), `world_setup` 1회, 키 down/up, 텍스트 지시 150ms × 10회 + 쿨다운, 종료 시 `complete`
- **Decision**: CSV 8행 동시성 2, 취소, 실패 행만 재시도(자동 재시도 없음), 내보내기

## 4. 기타 자동 검사

| 명령 | 결과 |
|---|---|
| `npm run lint` | 오류 0 |
| `npm run typecheck` | 오류 0 (TS strict) |
| `npm run build` | 성공 |
| `npm run check:secrets` | 통과 (심어 둔 가짜 `AIza…` 키를 탐지하는지도 확인) |

## 5. 아직 하지 못한 검증 (⛔)

1. 실제 키로 `/api/check-key` 모델 상태 확인
2. Live·Translate 임시 토큰 발급과 실제 음성 왕복, 자막 언어 코드, `goAway` 수신
3. Genie 4 유료 티어 세션(첫 프레임 시간, WebRTC 연결, `complete` 후 과금 중단)
4. Decision 1 실제 확률·신뢰도 응답 형태와 Zod 스키마 일치(불일치 시 "응답 형식이 바뀌었을 수 있습니다" + 원본 JSON 보기로 표시되도록 구현)
5. 실제 비용과 화면 추정치 비교
6. Safari·Firefox, 실제 마이크·블루투스 장치, 학교 네트워크(WebRTC 차단) 환경
7. 스크린리더(NVDA·VoiceOver) 실사용 점검
