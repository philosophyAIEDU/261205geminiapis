#!/usr/bin/env node
/**
 * 비밀값 검사 — 소스·빌드 결과물(dist)·문서에 API 키나 비밀값처럼 보이는 문자열이 없는지 확인합니다.
 * 사용: npm run check:secrets  (빌드 후 실행하면 dist 도 검사)
 * 찾으면 파일·줄 번호만 출력하고(값은 가려서) 종료 코드 1로 끝납니다.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const TARGETS = ['src', 'netlify', 'public', 'dist', 'docs', 'scripts', 'tests', 'index.html', 'README.md', 'netlify.toml', 'server'];
const SKIP_DIRS = new Set(['node_modules', '.git']);
const TEXT_EXT = /\.(ts|tsx|js|mjs|cjs|jsx|json|html|css|md|toml|txt|csv|map|svg|yml|yaml)$/i;

const PATTERNS = [
  ['Google API 키', /AIza[0-9A-Za-z_-]{35}/g],
  ['개인 키(PEM)', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g],
  ['OAuth 클라이언트 비밀', /GOCSPX-[0-9A-Za-z_-]{20,}/g],
  ['Google OAuth 액세스 토큰', /ya29\.[0-9A-Za-z_-]{20,}/g],
  ['키 쿼리 파라미터', /[?&]key=AIza/g],
  ['VITE_ 키 환경변수', /VITE_[A-Z_]*(?:API_)?KEY\s*=/g],
];
// 테스트에 일부러 넣은 가짜 키 표식은 허용
const ALLOW = /FAKE|EXAMPLE|xxxxxxxx|0{20,}/i;

function walk(p) {
  if (!existsSync(p)) return [];
  const st = statSync(p);
  if (st.isFile()) return TEXT_EXT.test(p) || !p.includes('.') ? [p] : [];
  return readdirSync(p).flatMap((n) => (SKIP_DIRS.has(n) ? [] : walk(join(p, n))));
}

const findings = [];
for (const f of TARGETS.flatMap((t) => walk(join(ROOT, t)))) {
  const lines = readFileSync(f, 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const [name, re] of PATTERNS) {
      for (const m of line.matchAll(re)) {
        if (ALLOW.test(line)) continue;
        if (rel(f) === 'scripts/check-secrets.mjs') continue;
        findings.push(`${rel(f)}:${i + 1}  ${name}  (${m[0].slice(0, 6)}…가림)`);
      }
    }
  });
}

// .env 파일이 git 에 올라가 있지 않은지
try {
  const tracked = execSync('git ls-files', { encoding: 'utf8' }).split('\n');
  for (const t of tracked) if (/(^|\/)\.env(\..*)?$/.test(t) && !t.endsWith('.env.example')) findings.push(`${t}  .env 파일이 git 에 포함됨`);
} catch {
  /* git 없음 — 건너뜀 */
}

function rel(p) {
  return relative(ROOT, p).replaceAll('\\', '/');
}

if (findings.length) {
  console.error(`비밀값으로 보이는 항목 ${findings.length}개:`);
  for (const x of findings) console.error(`  - ${x}`);
  process.exit(1);
}
console.log(`비밀값 검사 통과 (검사 대상: ${TARGETS.filter((t) => existsSync(join(ROOT, t))).join(', ')})`);
