import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import MainPage from './pages/MainPage/MainPage';

// 운영진 페이지는 따로 불러옴 (일반 방문자는 Firebase 코드를 내려받지 않음)
const AdminPage = lazy(() => import('./admin/AdminPage'));
const ADMIN_PATH = '/wlqqnwjsdyd';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />
        {/* 게임 창: 목록 위에 모달로 뜨고 주소만 /game/BGG아이디 */}
        <Route path="/game/:gameId" element={<MainPage />} />
        <Route
          path={ADMIN_PATH}
          element={
            <Suspense fallback={null}>
              <AdminPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/?page=1" replace />} />
      </Routes>
      {/* Vercel 방문자 통계 */}
      <Analytics />
    </BrowserRouter>
  );
}

export default App;
