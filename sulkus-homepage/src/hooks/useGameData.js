import { useEffect, useMemo, useState } from 'react';
import {
  PUBLISHED_URL, bundledData, fetchPublished, loadCachedPublished, saveCachedPublished,
} from '../data/published';
import { cleanGames } from '../utils/gameQuery';

/**
 * 사이트용 게임 데이터.
 * 1) 지난번에 받아 둔 반영 데이터(브라우저 저장)가 있으면 그걸로 바로 그림 (한글 설명 포함)
 * 2) 없으면 저장소 데이터(games.ko.json, 한글 설명 없음)로 그림
 * 3) 그 사이 운영진 페이지에서 반영한 최신 데이터를 받아와서 바꿔 끼우고 다시 저장
 *
 * koPending: 아직 한글 설명이 없는 데이터로 그리는 중이고 최신 데이터를 기다리는 중
 *            → 이때 KOR 화면은 영어 설명을 잠깐 보여줬다 바뀌지 않게 비워 둠
 * fresh: 최신 데이터 받아오기가 끝남 (성공·실패 상관없이) → 이때부터 "없는 게임" 판단
 */
export function useGameData() {
  const [state, setState] = useState(() => {
    const cached = loadCachedPublished();
    return {
      data: cached || bundledData,
      koPending: !cached && Boolean(PUBLISHED_URL),
      fresh: !PUBLISHED_URL,
    };
  });

  useEffect(() => {
    const controller = new AbortController();
    fetchPublished({ signal: controller.signal })
      .then((pub) => {
        if (pub) {
          saveCachedPublished(pub);
          setState({ data: pub, koPending: false, fresh: true });
        } else {
          setState((s) => ({ ...s, koPending: false, fresh: true }));
        }
      })
      .catch(() => {
        // 실패하면 지금 데이터 그대로 (한글 설명 없으면 영어로)
        if (!controller.signal.aborted) setState((s) => ({ ...s, koPending: false, fresh: true }));
      });
    return () => controller.abort();
  }, []);

  const { data, koPending, fresh } = state;
  const games = useMemo(() => cleanGames(data.games), [data]);

  // 한글 이름 → 설명 (운영진 사전 / AI 번역에서 온 것)
  const termDescs = useMemo(() => {
    const byKo = {};
    for (const type of ['mechanics', 'categories']) {
      byKo[type] = {};
      for (const t of Object.values(data.terms?.[type] || {})) {
        if (t?.ko && t?.desc) byKo[type][t.ko] = t.desc;
      }
    }
    return byKo;
  }, [data]);

  return { games, termDescs, koPending, fresh };
}
