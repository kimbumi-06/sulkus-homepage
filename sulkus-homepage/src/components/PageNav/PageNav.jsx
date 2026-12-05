import { Link } from 'react-router-dom';
import './PageNav.css';

// 페이지 번호를 5개씩 묶어서 보여줌: 1~5, 6~10, ...
const BLOCK = 5;

// [처음] [이전] 1 2 3 4 5 [다음] [끝]
// - 처음/끝: 1페이지면 '처음', 마지막 페이지면 '끝'을 숨김
// - 이전/다음: 앞/뒤 묶음으로 이동 (6~10에서 '이전' → 5, 1~5에서 '다음' → 6)
function PageNav({ current, totalPages, hrefFor }) {
  if (totalPages <= 1) return null;

  const blockStart = Math.floor((current - 1) / BLOCK) * BLOCK + 1;
  const blockEnd = Math.min(blockStart + BLOCK - 1, totalPages);
  const pages = [];
  for (let p = blockStart; p <= blockEnd; p++) pages.push(p);

  return (
    <nav className="page-nav">
      {current > 1 && <Link to={hrefFor(1)}>처음</Link>}
      {blockStart > 1 && <Link to={hrefFor(blockStart - 1)}>이전</Link>}
      {pages.map((p) => (
        <Link key={p} to={hrefFor(p)} className={p === current ? 'active' : ''}>
          {p}
        </Link>
      ))}
      {blockEnd < totalPages && <Link to={hrefFor(blockEnd + 1)}>다음</Link>}
      {current < totalPages && <Link to={hrefFor(totalPages)}>끝</Link>}
    </nav>
  );
}

export default PageNav;
