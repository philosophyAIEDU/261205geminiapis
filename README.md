# 필로소피 AI 교육 LAB (Philosophy AI Education Lab)

교수님이 **본인의 Gemini API 키**로 Google의 새 AI 4가지를 수업 상황에 맞게 직접 체험하는 실습 플랫폼입니다.

| 실험실 | API | 한 줄 설명 |
|---|---|---|
| AI 가상세계 실험실 `/lab/genie` | Genie 4 (Interactions API) | 글로 설명한 장소를 걸어 다니는 실시간 영상 세계 |
| 실시간 AI 교수·학습 실험실 `/lab/live` | Gemini 4 Live (Live API) | 말로 묻고 답하는 AI 튜터·토론 상대 |
| 실시간 통역 실험실 `/lab/translate` | Gemini 4 Live Translate | 강의·상담 실시간 통역과 원문·번역 자막 |
| AI 판단·평가 실험실 `/lab/decision` | Gemini Decision 1 (Decisions API) | 루브릭·분류 기준에 따른 확률·신뢰도 판단 |

그 밖에 전공별 활용 사례 64개(`/ideas`), 수업안 빌더(`/lesson-builder`), API 비교(`/compare`), 초보자용 이용 가이드(`/guide`, API 설명·교육적 활용·비용·데이터·윤리·용어집), 설정(`/settings`)이 있습니다.

> ⚠️ 이 사이트는 공식 문서(2026-12-05 확인)에 맞춰 구현했지만 **실제 Google API로는 아직 검증하지 않았습니다**(모의 응답으로만 테스트). 자세한 내용은 [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## 빠른 시작

```bash
npm ci
```

```bash
npx netlify dev
```

브라우저에서 http://localhost:8888 → 아무 실험실 → API 키 붙여넣기 → "키 사용하기". 키가 없으면 예시 모드로 화면 흐름을 볼 수 있습니다.

## 보안 원칙 (요약)

- 키는 **탭 메모리에만** 있습니다. 저장소·쿠키·URL에 저장하지 않으며 새로고침하면 사라집니다.
- 실시간 API는 서버가 **임시 토큰**만 발급하고, 브라우저가 Google에 직접 연결합니다.
- 서버 함수는 키·입력을 기록하지 않습니다(오류 코드·상태만). 분석·추적 도구 없음.
- 유료 호출 전 확인창, 자동 재시도 없음, 성적 자동 확정 없음.

자세히: [docs/SECURITY.md](docs/SECURITY.md)

## 개발 명령

| 명령 | 설명 |
|---|---|
| `npm run dev` | 프론트엔드 개발 서버(함수 없음) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript strict |
| `npm test` | 단위 테스트(정책 테스트 포함) |
| `npm run test:e2e` | Playwright E2E(모의 응답, 3개 뷰포트, axe) |
| `npm run build` | 프로덕션 빌드 |
| `npm run check:secrets` | 키·비밀값 패턴 검사 |

## 문서

- [docs/API_RESEARCH.md](docs/API_RESEARCH.md) — 공식 API 조사(모델 ID, 엔드포인트, 필드, 가격, 출처)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — 구조와 설계 결정
- [docs/SECURITY.md](docs/SECURITY.md) — 키·데이터 보호
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md) — 테스트 결과와 미검증 항목
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Netlify 배포
- [server/README.md](server/README.md) — 서버 함수 목록

## 기술 스택

React 19 · TypeScript(strict) · Vite · Tailwind CSS · React Router · Zod · Recharts · Lucide · @google/genai · Netlify Functions · Vitest · Testing Library · Playwright · axe-core

## 브랜드

**필로소피 AI 교육** — AI로 성장하고, 그 성장을 나눈다.
홈페이지 https://philosophyaiedu.com/ · 교육 문의 https://philosophyaiedu.com/education-inquiry · dearname27@naver.com
