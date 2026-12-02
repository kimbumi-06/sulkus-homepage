// 화면 언어(KOR/ENG) 전환: 설명·메커니즘·장르만 영어 원문으로 바꿔 보여준다.
import { createContext, useContext } from 'react';
import dictionary from './dictionary';

export const LangContext = createContext({ lang: 'ko', setLang: () => {} });

export const useLang = () => useContext(LangContext);

const STORAGE_KEY = 'sulkus-lang';

export function loadLang() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ko';
  } catch {
    return 'ko';
  }
}

export function saveLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* 저장 못 해도 화면 전환은 됨 */
  }
}

const koToEn = Object.fromEntries(Object.entries(dictionary).map(([en, ko]) => [ko, en]));

/**
 * 메커니즘/장르를 [{ ko, en }] 로. ko는 아이콘·설명 찾는 키로 계속 쓰고, 화면에는 언어에 맞는 쪽을 보여줌.
 * 동기화된 데이터는 영문 배열이 한글 배열과 순서가 같고,
 * 예전 데이터는 영문이 쉼표 문자열이라(이름 안에도 쉼표가 있어 못 나눔) 사전으로 역변환.
 */
export function termPairs(game, type) {
  const ko = game[`${type}_ko`] || [];
  const en = game[type];
  if (Array.isArray(en) && en.length === ko.length) {
    return ko.map((k, i) => ({ ko: k, en: en[i] || k }));
  }
  return ko.map((k) => ({ ko: k, en: koToEn[k] || k }));
}
