import './LangToggle.css';
import { useLang } from '../../data/lang';

const OPTIONS = [
  { id: 'ko', label: 'KOR' },
  { id: 'en', label: 'ENG' },
];

/** 오른쪽 아래 작은 언어 전환 버튼 (설명·메커니즘·장르) */
function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="langtoggle" role="group" aria-label="설명 언어">
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          className={lang === o.id ? 'active' : ''}
          aria-pressed={lang === o.id}
          onClick={() => setLang(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default LangToggle;
