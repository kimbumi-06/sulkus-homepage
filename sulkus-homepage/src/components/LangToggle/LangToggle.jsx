import './LangToggle.css';
import { Globe } from 'lucide-react';
import { useLang } from '../../data/lang';

/** 지구본 버튼: 누를 때마다 설명·메커니즘·장르를 한글 ↔ 영어로 (영어일 땐 노란 원) */
function LangToggle() {
  const { lang, setLang } = useLang();
  const en = lang === 'en';
  const label = en ? '한글로 보기' : '영어로 보기 (English)';
  return (
    <button
      type="button"
      className={`langtoggle ${en ? 'active' : ''}`}
      aria-pressed={en}
      aria-label={label}
      title={label}
      onClick={() => setLang(en ? 'ko' : 'en')}
    >
      <Globe size={18} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

export default LangToggle;
