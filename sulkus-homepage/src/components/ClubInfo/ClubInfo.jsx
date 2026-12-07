import { Instagram, MessageCircle, MapPin } from 'lucide-react';
import './ClubInfo.css';

const INSTAGRAM = 'https://www.instagram.com/ku_sulkus/';
const KAKAO = 'https://pf.kakao.com/_uUaqxj';

// 페이지 맨 아래 동아리 정보: 이름 · 인스타 · 카톡 문의 · 동아리방 위치
function ClubInfo() {
  return (
    <section className="club" aria-label="동아리 정보">
      <p className="club__name">
        <strong>뇌의주름</strong>
        <span>고려대학교 중앙 보드게임 동아리</span>
      </p>
      <div className="club__links">
        <a className="club__link" href={INSTAGRAM} target="_blank" rel="noreferrer">
          <Instagram size={16} strokeWidth={1.75} />
          @ku_sulkus
        </a>
        <a className="club__link" href={KAKAO} target="_blank" rel="noreferrer">
          <MessageCircle size={16} strokeWidth={1.75} />
          카카오톡 문의
        </a>
      </div>
      <p className="club__room">
        <MapPin size={14} strokeWidth={1.75} />
        고려대학교 한투스퀘어(학생회관) 529호
      </p>
    </section>
  );
}

export default ClubInfo;
