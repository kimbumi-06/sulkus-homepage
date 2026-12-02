import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './PageNav.css';

// 1 ... 4 5 [6] 7 8 ... 42 형태로 표시
function getPageList(current, total, delta = 2) {
  const list = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
      list.push(i);
    } else if (list[list.length - 1] !== '...') {
      list.push('...');
    }
  }
  return list;
}

// 휴대폰에선 현재 페이지 양옆 1개씩만 (지구본 버튼과 한 줄에 들어가게)
const PHONE = '(max-width: 560px)';
function usePhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const mq = window.matchMedia(PHONE);
    const onChange = () => setPhone(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return phone;
}

function PageNav({ current, totalPages, hrefFor }) {
  const phone = usePhone();
  if (totalPages <= 1) return null;

  return (
    <nav className="page-nav">
      {current > 1 && <Link to={hrefFor(current - 1)}>이전</Link>}
      {getPageList(current, totalPages, phone ? 1 : 2).map((p, idx) =>
        p === '...' ? (
          <span key={`dots-${idx}`}>…</span>
        ) : (
          <Link
            key={p}
            to={hrefFor(p)}
            className={p === current ? 'active' : ''}
          >
            {p}
          </Link>
        )
      )}
      {current < totalPages && <Link to={hrefFor(current + 1)}>다음</Link>}
    </nav>
  );
}

export default PageNav;
