import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import './GoneNotice.css';

// 예전에 공유된 게임 링크인데 그 게임이 더 이상 컬렉션에 없을 때 띄우는 안내
// 확인 / 바탕 클릭 / Esc → 목록으로
function GoneNotice({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => (e.key === 'Escape' || e.key === 'Enter') && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="gone__overlay" onClick={onClose}>
      <div
        className="gone"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="gone-text"
        onClick={(e) => e.stopPropagation()}
      >
        <p id="gone-text">해당 게임은 더 이상 뇌의주름에서 소유하고 있지 않습니다.</p>
        <button type="button" className="gone__ok" onClick={onClose} autoFocus>
          목록으로
        </button>
      </div>
    </div>,
    document.body
  );
}

export default GoneNotice;
