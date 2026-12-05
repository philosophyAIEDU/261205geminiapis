# 배포 가이드 (Netlify)

## 1. 준비

- Node.js 22 LTS 이상(`engines: >=22.12`), npm
- Netlify 계정, 이 저장소에 대한 접근 권한
- 🔴 **서버에 넣을 API 키·환경변수는 없습니다.** 키는 교수님이 사이트에서 직접 입력합니다.

## 2. 로컬 실행

```bash
npm ci
```

```bash
npm run dev            # 프론트엔드만 (http://localhost:5173) — /api/* 는 동작하지 않음, 예시 모드 확인용
```

```bash
npx netlify dev        # 프론트엔드 + Functions 함께 (http://localhost:8888)
```

## 3. 배포 전 점검

```bash
npm run lint && npm run typecheck && npm test
```

```bash
npm run build && npm run check:secrets
```

```bash
npm run test:e2e       # Playwright (빌드 후 vite preview 에서 모의 응답으로 실행)
```

## 4. Netlify 설정

`netlify.toml` 에 모두 들어 있습니다.

| 항목 | 값 |
|---|---|
| Build command | `npm run build` |
| Publish directory | `dist` |
| Functions directory | `netlify/functions` |
| Node 버전 | 22 |
| 리다이렉트 | `/api/*` → `/.netlify/functions/:splat`, 나머지 → `/index.html` (SPA) |
| 보안 헤더 | CSP, Permissions-Policy, HSTS 등 (SECURITY.md) |

### 순서

1. Netlify → **Add new site → Import an existing project** → 이 저장소 선택
2. 빌드 설정은 `netlify.toml` 이 자동 적용됨(그대로 두기)
3. **환경변수는 추가하지 않습니다.**
4. Deploy → 배포 주소에서 `/guide`, `/lab/decision`(예시 모드) 확인
5. 실제 키로 `/lab/decision` → "키 사용하기" → 모델 상태 배지 확인 → 판단 1건 실행

## 5. 한도와 주의

- Functions 본문 6MB → 이 사이트는 5.5MB 상한, Decision 파일은 프록시 4MB / 직접 모드 20MB.
- Functions 실행 시간 제한(동기 함수) 안에서 끝나도록 Decision 요청은 1건씩 처리(타임아웃 50초).
- 실시간 스트림(Live·Translate·Genie)은 브라우저 ↔ Google 직접 연결이라 Functions 시간 제한과 무관.
- 사용자 정의 도메인을 붙이면 HTTPS가 필수입니다(마이크·카메라 권한).

## 6. 배포 후 확인 체크리스트

- [ ] 개발자 도구 → Application: localStorage·sessionStorage·쿠키에 키 없음
- [ ] Network: `/api/*` 요청 URL에 키 없음, WebSocket 주소에 `access_token=auth_tokens/…` 만 있음
- [ ] Netlify Functions 로그에 `[token] CODE 400` 형태 외의 내용 없음
- [ ] 실제 키로 4개 실험실 각 1회 실행(Genie는 유료 티어 키 필요, 비용 약 $0.10/초)
