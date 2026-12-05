import { Link } from 'react-router-dom';
import { LAB_LIST } from '../data/labs';
import { BrandCharacter } from '../components/common/BrandCharacter';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl py-10 text-center">
      <BrandCharacter size={96} className="mx-auto" />
      <h1 className="mt-6 text-3xl">페이지를 찾을 수 없습니다</h1>
      <p className="mt-3 text-muted">주소가 바뀌었거나 잘못 입력되었을 수 있습니다. 아래에서 원하시는 곳으로 이동해 주세요.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className="btn-primary no-underline">
          홈으로
        </Link>
        {LAB_LIST.map((l) => (
          <Link key={l.id} to={l.path} className="btn-secondary no-underline">
            {l.koName}
          </Link>
        ))}
      </div>
    </div>
  );
}
