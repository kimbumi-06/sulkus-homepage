import './MainPage.css';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import GameCard from '../../components/GameCard/GameCard';
import PageNav from '../../components/PageNav/PageNav';
import GameModal from '../../components/GameModal/GameModal';
import GoneNotice from '../../components/GoneNotice/GoneNotice';
import Toolbar from '../../components/Toolbar/Toolbar';
import { useGameQuery } from '../../hooks/useGameQuery';
import { useGameData } from '../../hooks/useGameData';
import { TermDescContext } from '../../data/termDescs';
import { LangContext, loadLang, saveLang } from '../../data/lang';
import LangToggle from '../../components/LangToggle/LangToggle';
import ClubInfo from '../../components/ClubInfo/ClubInfo';
import { collectMechanics } from '../../utils/gameQuery';
import * as images from '../../assets/images/index';

const PAGE_SIZE = 12;
const SITE_TITLE = '뇌의주름: 고려대학교 중앙 보드게임 동아리';

function MainPage() {
  // 저장소 데이터로 바로 그리고, 운영진 페이지에서 반영한 최신 데이터가 오면 교체
  const { games, termDescs, koPending, fresh } = useGameData();
  const mechanics = useMemo(() => collectMechanics(games), [games]);
  const { params, setParams, pageGames, totalCount, totalPages, current, isValidPage, pageHref } =
    useGameQuery(games, PAGE_SIZE);
  // 열린 게임 = 주소의 /game/BGG아이디 (목록 검색·페이지 조건은 ?뒤에 그대로 유지)
  // 게임 객체 대신 id로 찾음 → 모달을 연 뒤 최신 데이터(소유·한글 설명 등)가 도착해도 바로 새 데이터로 바뀜
  const { gameId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const selected = useMemo(
    () => (gameId == null ? null : games.find((g) => String(g.id) === gameId) || null),
    [games, gameId]
  );
  const openModal = useCallback(
    (game) => navigate(`/game/${game.id}${location.search}`, { state: { fromList: true } }),
    [navigate, location.search]
  );
  // 목록에서 열었으면 뒤로가기와 똑같이 닫고, 링크로 바로 들어왔으면 목록 주소로 바꿈
  const fromList = Boolean(location.state?.fromList);
  const closeModal = useCallback(() => {
    if (fromList) navigate(-1);
    else navigate(`/${location.search}`, { replace: true });
  }, [fromList, navigate, location.search]);

  // 링크의 게임이 최신 목록에 없음 = 컬렉션에서 빠진 게임 → 안내 띄우고 목록으로
  const gone = gameId != null && fresh && !selected;
  const backToList = useCallback(
    () => navigate(`/${location.search}`, { replace: true }),
    [navigate, location.search]
  );

  // 브라우저 탭 제목: 게임 창이 열려 있으면 그 게임 이름, 닫으면 원래 제목
  // (게임 링크로 들어오면 서버가 미리보기용으로 게임 이름을 제목에 넣어 보내므로 닫을 때 되돌려야 함)
  const gameTitle = selected ? selected.name_ko || selected.name_en : '';
  useEffect(() => {
    document.title = gameTitle ? `${gameTitle} | 뇌의주름` : SITE_TITLE;
  }, [gameTitle]);

  // 게임 창 주소는 구글 검색에 올리지 않음 (검색엔 메인 주소만)
  useEffect(() => {
    if (!gameId) return undefined;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [gameId]);
  const [lang, setLangState] = useState(loadLang);
  const langValue = useMemo(
    () => ({ lang, koPending, setLang: (l) => { setLangState(l); saveLang(l); } }),
    [lang, koPending]
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [current]);

  if (!isValidPage) {
    return <Navigate to={pageHref(1)} replace />;
  }

  return (
    <LangContext.Provider value={langValue}>
      <TermDescContext.Provider value={termDescs}>
        {/* data-nosnippet: 화면 글자(필터·게임 소개 등)는 구글 검색 결과 설명에 안 쓰이게 → index.html의 동아리 소개글만 쓰임 */}
        <div className="mainpage" data-nosnippet="">
          <Toolbar
            brand={
              <Link className="mainpage__brand" to="/?page=1">
                <img className="mainpage__logo" src={images.logo} alt="" />
                <span className="mainpage__brand-name">Sulkus</span>
              </Link>
            }
            params={params}
            setParams={setParams}
            mechanics={mechanics}
          />

          {totalCount === 0 && (
            <p className="mainpage__empty">조건에 맞는 게임이 없어요.</p>
          )}

          <main className="mainpage__list">
            {pageGames.map((game) => (
              <GameCard key={game.id} game={game} onOpen={openModal} />
            ))}
          </main>

          {/* 페이지 번호는 가운데, 언어 전환(지구본)은 같은 줄 오른쪽 */}
          <footer className="mainpage__footer">
            <PageNav current={current} totalPages={totalPages} hrefFor={pageHref} />
            <LangToggle />
          </footer>

          {/* 동아리 정보 (인스타 · 카톡 문의 · 동아리방) */}
          <ClubInfo />

          <GameModal game={selected} onClose={closeModal} />
          <GoneNotice open={gone} onClose={backToList} />
        </div>
      </TermDescContext.Provider>
    </LangContext.Provider>
  );
}

export default MainPage;
