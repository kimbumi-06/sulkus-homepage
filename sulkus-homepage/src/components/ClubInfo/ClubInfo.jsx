import { Instagram, MessageCircle, MapPin } from 'lucide-react';
import './ClubInfo.css';

const INSTAGRAM = 'https://www.instagram.com/ku_sulkus/';
const KAKAO = 'https://pf.kakao.com/_uUaqxj';

// 페이지 맨 아래 동아리 정보 (두 줄)
// 1줄: 동아리 이름 / 2줄: 동아리방 · 인스타 · 카톡 문의 (좁으면 알아서 줄바꿈)
function ClubInfo() {
  return (
    <section className="club" aria-label="동아리 정보">
      <p className="club__name">고려대학교 중앙 보드게임 동아리 뇌의주름</p>
      <div className="club__row">
        <span className="club__room">
          <MapPin size={13} strokeWidth={1.5} />
          한투스퀘어(학생회관) 529호
        </span>
        <a className="club__link" href={INSTAGRAM} target="_blank" rel="noreferrer">
          <Instagram size={13} strokeWidth={1.5} />
          @ku_sulkus
        </a>
        <a className="club__link" href={KAKAO} target="_blank" rel="noreferrer">
          <MessageCircle size={13} strokeWidth={1.5} />
          카카오톡 문의
        </a>
      </div>
    </section>
  );
}

export default ClubInfo;
