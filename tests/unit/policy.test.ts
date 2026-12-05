/**
 * 정책 테스트 — 소스 코드 전체를 정적으로 검사해 절대 규칙이 지켜지는지 확인합니다.
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { MODEL_IDS } from '../../src/config/models';
import { TEXT_PAIRS, contrastRatio } from '../../src/config/designTokens';

const ROOT = join(__dirname, '../..');
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx|js|mjs)$/.test(n) ? [p] : [];
  });
}
const SRC = walk(join(ROOT, 'src'));
const FN = walk(join(ROOT, 'netlify'));
const ALL = [...SRC, ...FN, ...walk(join(ROOT, 'public'))];
const rel = (p: string) => relative(ROOT, p).replaceAll('\\', '/');
const read = (p: string) => readFileSync(p, 'utf8');

describe('색 대비 (WCAG AA 4.5:1)', () => {
  it.each(TEXT_PAIRS)('%s', (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('모델 ID 위치', () => {
  it('모델 ID 문자열 리터럴은 src/config/models.ts 에만 있다', () => {
    const ids = Object.values(MODEL_IDS);
    const offenders: string[] = [];
    for (const f of ALL) {
      if (rel(f) === 'src/config/models.ts') continue;
      const s = read(f);
      for (const id of ids) {
        // 따옴표로 둘러싼 "정확히 그 값"만 검사 (URL·설명문 속 언급은 허용)
        if (new RegExp(`['"\`]${id.replace(/-/g, '\\-')}['"\`]`).test(s)) offenders.push(`${rel(f)}: ${id}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe('예시(mock) 분리', () => {
  it('services·netlify 는 src/mocks 를 가져오지 않는다', () => {
    const bad = [...SRC.filter((f) => rel(f).startsWith('src/services/')), ...FN].filter((f) => /from ['"][^'"]*mocks\//.test(read(f)));
    expect(bad.map(rel)).toEqual([]);
  });
});

describe('API 키 보관 규칙', () => {
  it('브라우저 저장소 사용은 동의 기반 수업안 저장(lessonDraft.ts)뿐이다', () => {
    const bad = SRC.filter((f) => rel(f) !== 'src/services/lessonDraft.ts').filter((f) =>
      /\b(localStorage|sessionStorage)\s*\.|indexedDB\s*\.|document\.cookie/.test(read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')),
    );
    expect(bad.map(rel)).toEqual([]);
  });
  it('VITE_ 환경변수에 키를 두지 않는다', () => {
    const bad = SRC.filter((f) => /import\.meta\.env\.VITE_[A-Z_]*KEY/.test(read(f)));
    expect(bad.map(rel)).toEqual([]);
  });
  it('하드코딩된 Google API 키 형태(AIza…)가 없다', () => {
    const bad = ALL.filter((f) => /AIza[0-9A-Za-z_-]{35}/.test(read(f)));
    expect(bad.map(rel)).toEqual([]);
  });
  it('키를 URL 쿼리(?key=)로 보내지 않는다', () => {
    const bad = ALL.filter((f) => /[?&]key=\$\{/.test(read(f)));
    expect(bad.map(rel)).toEqual([]);
  });
});

describe('서버 함수 로그 규칙', () => {
  it('console 사용은 오류 코드·상태만 남기는 공용 함수 한 곳뿐', () => {
    const uses = FN.flatMap((f) => read(f).split('\n').map((l, i) => [rel(f), i + 1, l.trim()] as const)).filter(([, , l]) => /console\./.test(l));
    expect(uses.map(([f]) => f)).toEqual(['netlify/functions/_shared/http.ts']);
    expect(uses[0][2]).toMatch(/console\.error\(`\[\$\{fn\}\] \$\{code\} \$\{status\}`\)/);
  });
});

describe('외부 분석·추적 도구 없음', () => {
  it('package.json 에 분석·오류 추적 SDK가 없다', () => {
    const pkg = read(join(ROOT, 'package.json'));
    expect(pkg).not.toMatch(/sentry|google-analytics|gtag|mixpanel|amplitude|segment|hotjar|posthog|datadog/i);
  });
  it('index.html 에 외부 추적 스크립트가 없다', () => {
    expect(read(join(ROOT, 'index.html'))).not.toMatch(/googletagmanager|gtag\(|analytics/i);
  });
});
