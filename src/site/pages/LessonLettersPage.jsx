import { useLessonState } from '../utils/lessonState.js';
import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Home,
  Info,
  Volume2,
  X,
} from 'lucide-react';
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
  onGoHome,
  onOpenRules,
  onOpenMixed,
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

  const selected = LETTERS.find((l) => l.id === selectedId) || LETTERS[0];

  const playLetter = (letter) => {
    if (!letter?.audio) return;
    stopCurrentAudio();
    playAudioFile(letter.audio, {
      label: `${letterName(letter, lang)} (${letter.char})`,
      speed,
      presentation: 'quiet',
    });
  };

  const handleTileClick = (letter) => {
    setSelectedId(letter.id);
    playLetter(letter);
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
    if (filterKind) {
      const matches =
        (filterKind === 'thick' && letter.kind === 'thick') ||
        (filterKind === 'lisp' && letter.lisp) ||
        (filterKind === 'variable' && letter.kind === 'variable');
      if (matches) cls.push('is-filter-match');
      else cls.push('is-filter-dim');
    }
    return cls.join(' ');
  };

  return (
    <div className="sl-shell" style={{ '--sl-ar-size': `${arSize}px` }}>
      <div className="sl-container">
        {/* Top Lesson Bar */}
        <header className="sl-header">
          <div className="sl-head-left">
            <button
              type="button"
              className="sl-home-btn"
              onClick={onGoHome}
              aria-label={de ? 'Startseite' : 'Anasayfa'}
              title={de ? 'Startseite' : 'Anasayfa'}
            >
              <Home size={18} aria-hidden="true" />
            </button>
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
          <button
            type="button"
            className={`sl-legend-pill is-thick ${filterKind === 'thick' ? 'is-active' : ''}`}
            aria-pressed={filterKind === 'thick'}
            onClick={() => setFilterKind((k) => (k === 'thick' ? null : 'thick'))}
          >
            <span className="sl-dot red" aria-hidden="true" />
            <span>{de ? 'Dunkel (7)' : 'Kalın Harf (7)'}</span>
          </button>
          <button
            type="button"
            className={`sl-legend-pill is-lisp ${filterKind === 'lisp' ? 'is-active' : ''}`}
            aria-pressed={filterKind === 'lisp'}
            onClick={() => setFilterKind((k) => (k === 'lisp' ? null : 'lisp'))}
          >
            <span className="sl-dot blue" aria-hidden="true" />
            <span>{de ? 'Lispelnd (3)' : 'Peltek (3)'}</span>
          </button>
          <button
            type="button"
            className={`sl-legend-pill is-ra ${filterKind === 'variable' ? 'is-active' : ''}`}
            aria-pressed={filterKind === 'variable'}
            onClick={() => setFilterKind((k) => (k === 'variable' ? null : 'variable'))}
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
          {LETTERS.map((letter) => (
            <div key={letter.id} role="listitem" className="sl-tile-wrap">
              <button
                type="button"
                className={tileClasses(letter)}
                aria-pressed={letter.id === selected.id}
                aria-label={`${letterName(letter, lang)} (${letter.char})`}
                onClick={() => handleTileClick(letter)}
              >
                <span className="sl-tile-ar font-quran" lang="ar" dir="rtl">
                  {letter.char}
                </span>
              </button>
              <button
                type="button"
                className="sl-tile-info-btn"
                aria-label={
                  de
                    ? `Info zu ${letterName(letter, lang)}`
                    : `${letterName(letter, lang)} hakkında bilgi`
                }
                title={de ? 'Buchstaben-Info' : 'Harf bilgisi'}
                onClick={() => {
                  setSelectedId(letter.id);
                  setInfoLetter(letter);
                }}
              >
                <Info size={13} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        {/* Next Step CTA: Harf Kurallari (5 Adim) */}
        {onOpenRules && (
          <div className="sl-next-step-bar">
            <div className="sl-next-step-copy">
              <strong>
                {de ? 'Nächster Schritt: Buchstabenregeln (5 Schritte)' : 'Sonraki Adım: Harf Kuralları (5 Adım)'}
              </strong>
              <span>
                {de
                  ? '28 Buchstaben, 7 dunkle, 3 Lispellaute und 6 nicht verbindende Buchstaben Schritt für Schritt.'
                  : '28 harf, 7 kalın harf, 3 peltek harf ve birleşmeyen 6 harfi adım adım keşfet.'}
              </span>
            </div>
            <button
              type="button"
              className="sl-next-step-btn"
              onClick={onOpenRules}
            >
              <span>{de ? 'Weiter zu den Regeln' : 'Kurallara Geç'}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}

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
  );
}
