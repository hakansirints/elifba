import LessonLayout from '../components/LessonLayout.jsx';
import ContentProgress from '../components/ContentProgress.jsx';
import FocusNavigation from '../components/FocusNavigation.jsx';
import { useLessonState } from '../utils/lessonState.js';
import React, { useEffect, useRef, useState } from 'react';
import { Info, Square, Volume2, X } from 'lucide-react';
import { LETTERS, letterName } from '../../data/alphabetData.js';
import { FETHA_LETTERS } from '../data/siteFethaData.js';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import '../styles/site-lesson-letters.css';
import '../styles/site-lesson-rules.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';
const FETHA_ALPHABET = FETHA_LETTERS.map(letter => {
  const base = LETTERS.find(item => item.id === (letter.id === 28 ? 29 : letter.id));
  return {
    ...base,
    ...letter,
    kind: letter.kind === 'ra' ? 'variable' : letter.kind,
  };
});

function matchesCategory(letter, kind) {
  return !kind || (kind === 'lisp' ? letter.lisp : letter.kind === kind);
}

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
  fetha = false,
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const letters = fetha ? FETHA_ALPHABET : LETTERS;
  const title = fetha
    ? (de ? 'Buchstabentabelle mit Fetha' : 'Üstünlü Harfler Tablosu')
    : (de ? 'Koranbuchstabentabelle' : 'Kur’an Harfleri Tablosu');
  const raLabel = fetha
    ? (de ? 'رَ (dunkel)' : 'رَ (Kalın okunur)')
    : (de ? 'ر (wechselnd)' : 'ر (Duruma göre)');
  const [selectedId, setSelectedId] = useLessonState('selectedId', null);
  const [filterKind, setFilterKind] = useLessonState('filterKind', null);
  const [arSize, setArSize] = useState(() => loadTileSize());
  const [infoLetter, setInfoLetter] = useState(null);
  const [infoHint, setInfoHint] = useState('idle');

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
  const matchingLetters = letters.filter(letter => matchesCategory(letter, filterKind));
  const selected = letters.find(letter => letter.id === selectedId);

  useEffect(() => {
    if (playingAll) selectedTile.current?.scrollIntoView({ block: 'nearest' });
  }, [playingAll, selectedId]);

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
        const next = matchingLetters[matchingLetters.indexOf(letter) + 1];
        if (sequence && next) playLetter(next, true);
        else setPlayingAll(false);
      },
    });
  };

  const changeFilter = kind => {
    stop();
    setFilterKind(filterKind === kind ? null : kind);
    setSelectedId(null);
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
    if (letter.id === selectedId) cls.push('is-selected');
    if (letter.kind === 'thick') cls.push('is-thick');
    if (letter.lisp) cls.push('is-lisp');
    if (letter.kind === 'variable') cls.push('is-ra');
    if (heard.has(letter.id)) cls.push('is-heard');
    return cls.join(' ');
  };

  return (<>
    <div className="sl-shell" style={{ '--sl-ar-size': `${arSize}px` }}>
      <div className="sl-container">
        <LessonLayout
          sectionId={1}
          lang={lang}
          title={title}
          description={de ? 'Zum Anhören einen Buchstaben antippen' : 'Sesini duymak için harfe dokun'}
          settings={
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
          }
        >
          <div className="sl-filter-bar">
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
                <span>{raLabel}</span>
              </button>
            </div>
            <div className="sl-listen sl-listen-tools">
              {!fetha && (
                <button
                  type="button"
                  className={`sl-info-trigger${infoHint === 'visible' && selected ? ' sl-info-highlight' : ''}`}
                  disabled={!selected}
                  aria-haspopup="dialog"
                  aria-label={selected ? (de ? `Buchstabeninfo zu ${selected.char}` : `${selected.char} harfinin bilgisi`) : (de ? 'Buchstabeninfo' : 'Harf bilgisi')}
                  onClick={() => {
                    stop();
                    setInfoHint('seen');
                    setInfoLetter(selected);
                  }}
                >
                  <Info size={16} aria-hidden="true" />
                  {selected
                    ? <span className="sl-info-button-letter font-quran" lang="ar" dir="rtl">{selected.char}</span>
                    : <span className="sl-info-button-letter" aria-hidden="true">–</span>}
                </button>
              )}
              <ContentProgress
                value={matchingLetters.filter(letter => heard.has(letter.id)).length}
                total={matchingLetters.length}
                suffix={de ? 'gehört' : 'dinlendi'}
              />
              <button type="button" onClick={playingAll ? stop : () => playLetter(matchingLetters[0], true)}>
                {playingAll ? <Square size={15} /> : <Volume2 size={17} />}
                {playingAll ? (de ? 'Stopp' : 'Durdur') : (de ? 'Alle hören' : 'Sırayla dinle')}
              </button>
              {infoHint === 'visible' && selected && (
                <span className="sl-info-tip" role="status">{de ? 'Hier findest du mehr über den Buchstaben.' : 'Harf bilgisini görmek için buraya dokun.'}</span>
              )}
            </div>
          </div>

          {/* Live Interactive Arabic Letters Grid (Right-to-Left) */}
          <div
            className="sl-grid"
            dir="rtl"
            role="list"
            aria-label={title}
          >
            {letters.map((letter) => (
              <div key={letter.id} role="listitem" className={`sl-tile-wrap${filterKind ? (matchesCategory(letter, filterKind) ? ' is-highlighted' : ' is-dimmed') : ''}`}>
                <button
                  type="button"
                  ref={letter.id === selectedId ? selectedTile : null}
                  className={tileClasses(letter)}
                  aria-pressed={letter.id === selectedId}
                  aria-label={`${letterName(letter, lang)} (${letter.char})`}
                  onClick={() => {
                    if (!fetha && infoHint === 'idle') setInfoHint('visible');
                    playLetter(letter);
                  }}
                >
                  <span className="sl-tile-ar font-quran" lang="ar" dir="rtl">
                    {letter.char}
                  </span>
                </button>
              </div>
            ))}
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
        </LessonLayout>
      </div>
    </div>
    <FocusNavigation />
  </>);
}
