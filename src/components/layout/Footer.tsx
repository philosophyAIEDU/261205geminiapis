import { Link } from 'react-router-dom';
import { BrandCharacter } from '../common/BrandCharacter';
import { LAB_LIST } from '../../data/labs';

const linkCls = 'text-night-muted no-underline hover:text-card hover:underline';

export function Footer() {
  return (
    <footer className="mt-12 bg-night text-night-muted">
      <div aria-hidden className="flex h-1">
        <span className="flex-1 bg-genie" />
        <span className="flex-1 bg-live" />
        <span className="flex-1 bg-translate" />
        <span className="flex-1 bg-gold" />
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3">
            <BrandCharacter size={40} />
            <p className="text-lg font-bold text-card">필로소피 AI 교육</p>
          </div>
          <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed">
            대학 교수님들의 강의·연구·행정업무를 AI로 개선하고, 직접 자신만의 AI 도구를 만들 수 있도록 돕는 실습 중심 교육 브랜드입니다.
          </p>
          <p className="mt-4 font-semibold text-gold">AI로 성장하고, 그 성장을 나눈다.</p>
        </div>

        <nav aria-label="푸터 실험실 메뉴">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-card">AI 실험실</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            {LAB_LIST.map((l) => (
              <li key={l.id}>
                <Link to={l.path} className={linkCls}>
                  {l.apiName}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="푸터 자료 메뉴">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-card">자료</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            <li>
              <Link to="/learn" className={linkCls}>
                API 쉽게 배우기
              </Link>
            </li>
            <li>
              <Link to="/ideas" className={linkCls}>
                전공별 활용 사례
              </Link>
            </li>
            <li>
              <Link to="/lesson-builder" className={linkCls}>
                수업안 빌더
              </Link>
            </li>
            <li>
              <Link to="/compare" className={linkCls}>
                API 비교
              </Link>
            </li>
            <li>
              <Link to="/guide" className={linkCls}>
                이용 가이드
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-card">문의</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            <li>
              공식 홈페이지:{' '}
              <a href="https://philosophyaiedu.com/" target="_blank" rel="noopener noreferrer" className="text-card underline">
                philosophyaiedu.com<span className="sr-only"> (새 창에서 열림)</span>
              </a>
            </li>
            <li>
              연수·강의 문의:{' '}
              <a href="https://philosophyaiedu.com/education-inquiry" target="_blank" rel="noopener noreferrer" className="text-card underline">
                교육 문의하기<span className="sr-only"> (새 창에서 열림)</span>
              </a>
            </li>
            <li>
              이메일:{' '}
              <a className="text-card underline" href="mailto:dearname27@naver.com">
                dearname27@naver.com
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-sm sm:px-6">
          이 웹사이트는 입력한 API 키·자료를 저장하지 않습니다. 실험 데이터는 Google API로 전송되며 Google의 정책이 적용됩니다.
        </p>
      </div>
    </footer>
  );
}
