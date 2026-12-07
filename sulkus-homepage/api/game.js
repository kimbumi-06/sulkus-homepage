// /game/BGG아이디 주소의 링크 미리보기(카톡 등)용.
// 미리보기 봇은 화면 코드를 실행하지 않고 처음 받은 HTML만 읽으므로,
// 사이트 HTML(index.html)의 제목·설명·사진 태그를 그 게임 것으로 바꿔서 돌려준다.
// 사람이 열면 똑같은 사이트가 뜨고, 화면에선 그 게임 모달이 열린다.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const bundled = require('../src/data/games.ko.json');

const SITE = 'https://www.sulkus.com';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const range = (a, b) => {
  a = String(a ?? '').trim();
  b = String(b ?? '').trim();
  if (!a || a === '0') return b && b !== '0' ? b : '';
  if (!b || b === '0' || a === b) return a;
  return `${a}-${b}`;
};

const listOf = (data) => (Array.isArray(data) ? data : data?.games || []);

// 1) 저장소에 들어 있는 목록에서 바로 찾고 (빠름)
// 2) 없으면(새로 들어온 게임) 운영진이 반영한 최신 목록에서 찾음 (Apps Script, 몇 초 걸림)
async function findGame(id) {
  const hit = listOf(bundled).find((g) => String(g.id) === id);
  if (hit) return hit;
  const appsScript = process.env.VITE_APPS_SCRIPT_URL;
  const url = process.env.VITE_GAMES_URL || (appsScript ? `${appsScript}?action=games` : null);
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    return listOf(await res.json()).find((g) => String(g.id) === id) || null;
  } catch {
    return null;
  }
}

// 이번 배포의 index.html (화면 코드 파일 이름이 배포마다 달라서 직접 받아옴)
async function loadIndexHtml(origin) {
  for (const base of [origin, SITE]) {
    try {
      const res = await fetch(`${base}/index.html`, { signal: AbortSignal.timeout(4000) });
      if (res.ok) return await res.text();
    } catch {
      /* 다음 주소로 */
    }
  }
  return null;
}

function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  return html.replace(re, `$1${esc(value)}$2`);
}

export function gameHtml(html, game, id) {
  const name = game.name_ko || game.name_en || '보드게임';
  const players = range(game.min_players, game.max_players);
  const time = range(game.min_time, game.max_time);
  const rating = Number(game.rating);
  const desc = [
    players && `${players}인`,
    time && `${time}분`,
    rating > 0 && `BGG 평점 ${rating.toFixed(1)}`,
  ].filter(Boolean).join(' · ') + ' | 뇌의주름 보드게임';
  const url = `${SITE}/game/${id}`;

  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(name)} | 뇌의주름</title>`);
  out = setMeta(out, 'name', 'description', desc);
  out = setMeta(out, 'property', 'og:title', name);
  out = setMeta(out, 'property', 'og:description', desc);
  out = setMeta(out, 'property', 'og:url', url);
  out = setMeta(out, 'name', 'twitter:title', name);
  out = setMeta(out, 'name', 'twitter:description', desc);
  if (game.image) {
    out = setMeta(out, 'property', 'og:image', game.image);
    out = setMeta(out, 'property', 'og:image:alt', name);
    out = setMeta(out, 'name', 'twitter:image', game.image);
    // 로고 크기(800x800)로 적힌 값은 게임 사진과 안 맞으니 지움
    out = out.replace(/\s*<meta property="og:image:(width|height)" content="[^"]*" \/>/g, '');
  }
  // 게임 주소는 구글 검색에 올리지 않음 (검색엔 메인 주소만)
  out = out.replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>');
  return out;
}

export async function GET(request) {
  const { origin, pathname, searchParams } = new URL(request.url);
  // vercel.json 에서 /game/:id → /api/game?id=:id 로 넘겨줌 (원래 주소가 그대로 오는 경우도 대비)
  const id = String(searchParams.get('id') || pathname.match(/\/game\/(\d+)/)?.[1] || '').replace(/\D/g, '');
  const [html, game] = await Promise.all([loadIndexHtml(origin), id ? findGame(id) : null]);
  if (!html) return Response.redirect(`${SITE}/`, 302);

  const body = game ? gameHtml(html, game, id) : html;
  return new Response(body, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      // 같은 게임 주소는 잠깐 저장해 두고 재사용 (새 배포 때는 자동으로 새로 만듦)
      'cache-control': 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400',
    },
  });
}
