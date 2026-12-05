import { Link } from 'react-router-dom';
import './PageNav.css';

// 페이지 번호는 5개만 보여줌
const SHOW = 5;

// [처음] [이전] 6 7 [8] 9 10 [다음] [끝]
// - 번호: 현재 페이지가 가운데 (1·2페이지는 1~5, 끝쪽은 마지막 5개)
// - 이전/다음: 한 페이지씩 이동
// - 1페이지면 처음·이전, 마지막 페이지면 다음·끝을 숨김
function PageNav({ current, totalPages, hrefFor }) {
  if (totalPages <= 1) return null;

  const half = Math.floor(SHOW / 2);
  const start = Math.max(1, Math.min(current - half, totalPages - SHOW + 1));
  const end = Math.min(totalPages, start + SHOW - 1);
  const pages = [];
  for (let p = start; p <= end; p++) pages.push(p);

  return (
    <nav className="page-nav">
      {current > 1 && <Link to={hrefFor(1)}>처음</Link>}
      {current > 1 && <Link to={hrefFor(current - 1)}>이전</Link>}
      {pages.map((p) => (
        <Link key={p} to={hrefFor(p)} className={p === current ? 'active' : ''}>
          {p}
        </Link>
      ))}
      {current < totalPages && <Link to={hrefFor(current + 1)}>다음</Link>}
      {current < totalPages && <Link to={hrefFor(totalPages)}>끝</Link>}
    </nav>
  );
}

export default PageNav;
