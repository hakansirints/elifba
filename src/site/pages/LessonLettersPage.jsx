import FocusNavigation from '../components/FocusNavigation.jsx';
import { useLessonState } from '../utils/lessonState.js';
import React, { useEffect, useRef, useState } from 'react';
import { Info, Square, Volume2, X } from 'lucide-react';
import { LETTERS, letterName } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import '../styles/site-lesson-letters.css';
import '../styles/site-lesson-rules.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return SIZE_DEFAULT;
}

export default function LessonLettersPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const [selectedId, setSelectedId] = useLessonState('selectedId', 1);
  const [filterKind, setFilterKind] = useLessonState('filterKind', null);
  const [arSize, setArSize] = useState(() => loadTileSize());
  const [infoLetter, setInfoLetter] = useState(null);

  useEffect(() => {
    if (!infoLetter) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setInfoLetter(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoLetter]);

  const selectedTile = useRef(null);
  const [playingAll, setPlayingAll] = useState(false);
  const [heard, setHeard] = useState(() => new Set());
  const visibleLetters = LETTERS.filter(letter =>
    !filterKind || (filterKind === 'lisp' ? letter.lisp : letter.kind === filterKind)
  );
  const selected = visibleLetters.find((l) => l.id === selectedId) || visibleLetters[0];

  useEffect(() => {
    if (playingAll) selectedTile.current?.scrollIntoView({ block: 'nearest' });
  }, [playingAll, selected.id]);

  const stop = () => {
    stopCurrentAudio();
    setPlayingAll(false);
  };

  const playLetter = (letter, sequence = false) => {
    if (!letter?.audio) return;
    stopCurrentAudio();
    setPlayingAll(sequence);
    setSelectedId(letter.id);
    playAudioFile(letter.audio, {
      label: `${letterName(letter, lang)} (${letter.char})`,
      speed,
      presentation: 'quiet',
      onError: () => setPlayingAll(false),
      onEnd: () => {
        setHeard(previous => new Set(previous).add(letter.id));
        const next = visibleLetters[visibleLetters.indexOf(letter) + 1];
        if (sequence && next) playLetter(next, true);
        else setPlayingAll(false);
      },
    });
  };

  const changeFilter = kind => {
    stop();
    setFilterKind(current => current === kind ? null : kind);
  };

  const adjustSize = (delta) => {
    setArSize((prev) => {
      const next = Math.max(SIZE_MIN, Math.min(SIZE_MAX, prev + delta));
      try {
        window.localStorage?.setItem(SIZE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetSize = () => {
    setArSize(SIZE_DEFAULT);
    try {
      window.localStorage?.setItem(SIZE_KEY, String(SIZE_DEFAULT));
    } catch {
      // Ignore storage errors
    }
  };

  const kindLabel = (letter) => {
    if (letter.kind === 'thick' && letter.lisp) return de ? 'Dunkel & Lispelnd' : 'Kalın & Peltek';
    if (letter.kind === 'thick') return de ? 'Dunkler Buchstabe' : 'Kalın Harf';
    if (letter.lisp) return de ? 'Lispelnd & Hell' : 'Peltek İnce';
    if (letter.kind === 'variable') return de ? 'Je nach Vokal (ر)' : 'Harekeye Göre (ر)';
    if (letter.kind === 'ligature') return de ? 'Verbindung (ل + ا)' : 'Birleşik Harf (ل + ا)';
    return de ? 'Heller Buchstabe' : 'İnce Harf';
  };

  const tileClasses = (letter) => {
    const cls = ['sl-tile'];
    if (letter.id === selected.id) cls.push('is-selected');
    if (letter.kind === 'thick') cls.push('is-thick');
    if (letter.lisp) cls.push('is-lisp');
    if (letter.kind === 'variable') cls.push('is-ra');
    if (heard.has(letter.id)) cls.push('is-heard');
    return cls.join(' ');
  };

  return (<>
    <div className="sl-shell" style={{ '--sl-ar-size': `${arSize}px` }}>
      <div className="sl-container">
        {/* Top Lesson Bar */}
        <header className="sl-header">
          <div className="sl-head-left">

            <div className="sl-titles">
              <h1>{de ? 'Die Buchstaben des Korans' : 'Kur’an Harfleri'}</h1>
              <span>
                {de
                  ? '1. Lektion · Tippe auf jeden Buchstaben, um ihn zu hören'
                  : '1. Ders · Sesini duymak için harfe dokun'}
              </span>
            </div>
          </div>

          <div className="sl-head-right">
            <SiteSettingsMenu
              lang={lang}
              theme={theme}
              effects={effects}
              fontSize={{
                label: de ? 'Schriftgröße' : 'Yazı Boyutu',
                onDecrease: () => adjustSize(-SIZE_STEP),
                onReset: resetSize,
                onIncrease: () => adjustSize(SIZE_STEP),
                canDecrease: arSize > SIZE_MIN,
                canReset: arSize !== SIZE_DEFAULT,
                canIncrease: arSize < SIZE_MAX,
              }}
              onLangChange={onLangChange}
              onThemeChange={onThemeChange}
              onEffectsChange={onEffectsChange}
            />
          </div>
        </header>

        {/* Interactive Color Legend */}
        <div
          className="sl-legend-row"
          role="group"
          aria-label={de ? 'Farblegende' : 'Harf renk anahtarı'}
        >
          <button type="button" className="sl-legend-pill" aria-pressed={!filterKind}
            onClick={() => changeFilter(null)}>
            {de ? 'Alle' : 'Tümü'}
          </button>
          <button
            type="button"
            className={`sl-legend-pill is-thick ${filterKind === 'thick' ? 'is-active' : ''}`}
            aria-pressed={filterKind === 'thick'}
            onClick={() => changeFilter('thick')}
          >
            <span className="sl-dot red" aria-hidden="true" />
            <span>{de ? 'Dunkel (7)' : 'Kalın Harf (7)'}</span>
          </button>
          <button
            type="button"
            className={`sl-legend-pill is-lisp ${filterKind === 'lisp' ? 'is-active' : ''}`}
            aria-pressed={filterKind === 'lisp'}
            onClick={() => changeFilter('lisp')}
          >
            <span className="sl-dot blue" aria-hidden="true" />
            <span>{de ? 'Lispelnd (3)' : 'Peltek (3)'}</span>
          </button>
          <button
            type="button"
            className={`sl-legend-pill is-ra ${filterKind === 'variable' ? 'is-active' : ''}`}
            aria-pressed={filterKind === 'variable'}
            onClick={() => changeFilter('variable')}
          >
            <span className="sl-dot green" aria-hidden="true" />
            <span>{de ? 'ر (wechselnd)' : 'ر (Duruma göre)'}</span>
          </button>
        </div>

        {/* Live Interactive Arabic Letters Grid (Right-to-Left) */}
        <div
          className="sl-grid"
          dir="rtl"
          role="list"
          aria-label={de ? 'Arabische Buchstaben' : 'Kur’an harfleri tablosu'}
        >
          {visibleLetters.map((letter) => (
            <div key={letter.id} role="listitem" className="sl-tile-wrap">
              <button
                type="button"
                ref={letter.id === selected.id ? selectedTile : null}
                className={tileClasses(letter)}
                aria-pressed={letter.id === selected.id}
                aria-label={`${letterName(letter, lang)} (${letter.char})`}
                onClick={() => playLetter(letter)}
              >
                <span className="sl-tile-ar font-quran" lang="ar" dir="rtl">
                  {letter.char}
                </span>
              </button>
            </div>
          ))}
        </div>

        <div className="sl-listen">
          <button type="button" aria-haspopup="dialog" onClick={() => { stop(); setInfoLetter(selected); }}>
            <Info size={16} /> {letterName(selected, lang)}
          </button>
          <small aria-live="polite">{visibleLetters.filter(letter => heard.has(letter.id)).length}/{visibleLetters.length} {de ? 'gehört' : 'dinlendi'}</small>
          <button type="button" onClick={playingAll ? stop : () => playLetter(visibleLetters[0], true)}>
            {playingAll ? <Square size={15} /> : <Volume2 size={17} />}
            {playingAll ? (de ? 'Stopp' : 'Durdur') : (de ? 'Alle hören' : 'Sırayla dinle')}
          </button>
        </div>

        {/* Optional Letter Info Popover */}
        {infoLetter && (
          <div
            className="sl-info-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={
              de
                ? `Info zu ${letterName(infoLetter, lang)}`
                : `${letterName(infoLetter, lang)} harfi bilgisi`
            }
            onClick={(e) => {
              if (e.target === e.currentTarget) setInfoLetter(null);
            }}
          >
            <div className="sl-info-card">
              <button
                type="button"
                className="sl-info-close"
                aria-label={de ? 'Schließen' : 'Kapat'}
                onClick={() => setInfoLetter(null)}
              >
                <X size={16} aria-hidden="true" />
              </button>

              <div className="sl-info-top">
                <div className="sl-info-glyph font-quran" lang="ar" dir="rtl">
                  {infoLetter.char}
                </div>
                <div className="sl-info-titles">
                  <span className="sl-info-kind">{kindLabel(infoLetter)}</span>
                </div>
              </div>

              <p className="sl-info-desc">
                {infoLetter.shape?.[lang]} {infoLetter.sound?.[lang]}
              </p>

              <div className="sl-info-actions">
                <button
                  type="button"
                  className="sl-info-play-btn"
                  onClick={() => playLetter(infoLetter)}
                >
                  <Volume2 size={17} aria-hidden="true" />
                  <span>{de ? 'Anhören' : 'Dinle'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    <FocusNavigation />
  </>);
}
