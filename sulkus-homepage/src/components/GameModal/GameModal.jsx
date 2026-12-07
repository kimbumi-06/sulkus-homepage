import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import './GameModal.css';
import * as images from '../../assets/images';
import { formatRange } from '../../utils/format';
import { X, ExternalLink, Link2, Check } from 'lucide-react';
import mechanicInfo from '../../data/mechanicInfo';
import { useTermDesc } from '../../data/termDescs';
import Marquee from '../Marquee/Marquee';
import { useLang, termPairs, pickDescription } from '../../data/lang';

// 장르/메커니즘 칩: 마우스를 올리면 칩 목록 아래에 설명
// name: 한글 이름(설명·아이콘 키), label: 영어 화면일 때 보여줄 이름 (그땐 한글 설명 숨김)
function TermChip({ type, name, label, className = '' }) {
  const koDesc = useTermDesc(type, name);
  const desc = label ? '' : koDesc;
  const Icon = type === 'mechanics' ? mechanicInfo[name]?.icon : null;
  return (
    <span className={`modal__mech ${className}`}>
      {Icon && <Icon className="modal__mech-icon" size={14} strokeWidth={1.75} />}
      {label || name}
      {desc && <span className="modal__mech-desc">{desc}</span>}
    </span>
  );
}

// 게임 창 공유용 짧은 주소 복사 (예: https://sulkus.com/game/224517)
function CopyLinkButton({ id }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    const url = `https://sulkus.com/game/${id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // 클립보드 권한이 없는 브라우저용
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
  };

  return (
    <button type="button" className="modal__bgg modal__copy" onClick={copy}>
      {copied ? '복사됨' : '게임 링크 복사'}
      {copied ? <Check size={13} strokeWidth={1.75} /> : <Link2 size={13} strokeWidth={1.75} />}
    </button>
  );
}

function GameModal({ game, onClose }) {
  const { lang, koPending } = useLang();
  const en = lang === 'en';
  // Esc로 닫기 + 모달 떠 있는 동안 뒤 페이지 스크롤 막기
  useEffect(() => {
    if (!game) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [game, onClose]);

  if (!game) return null;

  const {
    id, name_ko, name_en, rating, rank, weight, owner,
    min_players, max_players, min_time, max_time,
    image,
  } = game;
  // 시트 소유 칸(BGG 코멘트)은 "동아리 / 2026-03-20" 형태라 '/' 앞부분만 + " 소유" (예: 동아리 소유, 000 소유)
  const ownerName = String(owner || '').split('/')[0].trim();
  const ownerLabel = ownerName ? `${ownerName} 소유` : '';
  const mechanics = termPairs(game, 'mechanics');
  const categories = termPairs(game, 'categories');

  const paragraphs = pickDescription(game, lang, koPending)
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return createPortal(
    <div className="modal__overlay" onClick={onClose} data-nosnippet="">
      <article
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={name_ko || name_en}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal__close" onClick={onClose} aria-label="닫기">
          <X size={20} strokeWidth={1.75} />
        </button>

        <header className="modal__header">
          <div className="modal__rating">
            <img src={images.rating} alt="" />
            <span>{Number(rating).toFixed(1)}</span>
          </div>
          <div className="modal__title">
            {/* 제목이 띠보다 길면 카드처럼 옆으로 흘러감 */}
            <div className="modal__title-text">
              <h2>
                <Marquee align="left">{name_ko || name_en}</Marquee>
              </h2>
              {name_ko && (
                <p>
                  <Marquee align="left">{name_en}</Marquee>
                </p>
              )}
            </div>
            {/* 게임 시트 소유 칸(BGG 컬렉션 코멘트)의 '/' 앞부분 (동아리 / 이름 등) */}
            {ownerLabel && <span className="modal__owner">{ownerLabel}</span>}
          </div>
        </header>

        <div className="modal__body">
          {image && <img className="modal__image" src={image} alt={name_en} />}

          <div className="modal__info">
            <ul className="modal__stats">
              <li>
                <img src={images.playtime} alt="" />
                <span>{formatRange(min_time, max_time)}분</span>
              </li>
              <li>
                <img src={images.players} alt="" />
                <span>{formatRange(min_players, max_players)}인</span>
              </li>
              <li>
                <img src={images.ranking} alt="" />
                <span>{rank === 'N/A' ? '랭킹 외' : `${rank}위`}</span>
              </li>
              {weight && Number(weight) > 0 && (
                <li>
                  <span className="modal__weight">난이도</span>
                  <span>{Number(weight).toFixed(1)} / 5</span>
                </li>
              )}
            </ul>

            {categories.length > 0 && (
              <section>
                <h3>장르</h3>
                <div className="modal__chips modal__chips--genre">
                  {categories.map((c) => (
                    <TermChip key={c.ko} type="categories" name={c.ko} label={en ? c.en : undefined} className="modal__genre" />
                  ))}
                </div>
              </section>
            )}

            {mechanics.length > 0 && (
              <section>
                <h3>메커니즘</h3>
                <div className="modal__chips modal__chips--mechanic">
                  {mechanics.map((m) => (
                    <TermChip key={m.ko} type="mechanics" name={m.ko} label={en ? m.en : undefined} />
                  ))}
                </div>
              </section>
            )}

            <div className="modal__links">
              <a
                className="modal__bgg"
                href={`https://boardgamegeek.com/boardgame/${id}`}
                target="_blank"
                rel="noreferrer"
              >
                BGG에서 보기 <ExternalLink size={13} strokeWidth={1.75} />
              </a>
              <CopyLinkButton id={id} />
            </div>
          </div>
        </div>

        {paragraphs.length > 0 && (
          <div className="modal__desc">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        )}
      </article>
    </div>,
    document.body
  );
}

export default GameModal;
