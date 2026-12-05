import { BrandCharacter } from '../common/BrandCharacter';
import { ExternalLink } from '../common/ui';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.5fr_1fr]">
        <div className="flex gap-4">
          <BrandCharacter size={56} />
          <div>
            <p className="font-bold">필로소피 AI 교육</p>
            <p className="mt-2 max-w-xl text-muted">
              필로소피 AI 교육은 대학 교수님들의 강의·연구·행정업무를 AI로 개선하고, 직접 자신만의 AI 도구를 만들 수 있도록 돕는 실습 중심 교육 브랜드입니다.
            </p>
            <p className="mt-3 font-semibold text-gold-ink">AI로 성장하고, 그 성장을 나눈다.</p>
          </div>
        </div>
        <ul className="space-y-2">
          <li>
            공식 홈페이지: <ExternalLink href="https://philosophyaiedu.com/">philosophyaiedu.com</ExternalLink>
          </li>
          <li>
            연수·강의 문의: <ExternalLink href="https://philosophyaiedu.com/education-inquiry">교육 문의하기</ExternalLink>
          </li>
          <li>
            이메일: <a className="font-medium text-live-ink underline" href="mailto:dearname27@naver.com">dearname27@naver.com</a>
          </li>
          <li className="pt-2 text-sm text-muted">
            이 웹사이트는 입력한 API 키·자료를 저장하지 않습니다. 실험 데이터는 Google API로 전송되며 Google의 정책이 적용됩니다.
          </li>
        </ul>
      </div>
    </footer>
  );
}
