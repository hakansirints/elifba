import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CircleHelp,
  Copy,
  Focus,
  Home,
  Info,
  Maximize2,
  Minimize2,
  Moon,
  Settings,
  Star,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { LETTERS, letterName } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import { FlagDE, FlagTR } from '../common/CountryFlags.jsx';
import '../../styles/page14-live.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_KEY = 'elifba_p14_live_size_v1';

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return 38;
}

function SquirrelMiniIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <ellipse cx="10.5" cy="9" rx="3.2" ry="4.4" transform="rotate(-12 10.5 9)" fill="currentColor" />
      <ellipse cx="21.5" cy="9" rx="3.2" ry="4.4" transform="rotate(12 21.5 9)" fill="currentColor" />
      <ellipse cx="16" cy="17.5" rx="10" ry="8.5" fill="currentColor" />
      <circle cx="12.5" cy="16.2" r="1.6" fill="#9A3412" />
      <circle cx="19.5" cy="16.2" r="1.6" fill="#9A3412" />
    </svg>
  );
}

export default function Page14LiveLesson({
  lang = 'tr',
  speed = 1,
  completedStars = 0,
  theme = 'aqua',
  fullscreen = false,
  focus = false,
  onLangChange,
  onThemeChange,
  onToggleFullscreen,
  onToggleFocus,
  onOpenGuide,
  onSwitchToBook,
  onGoHome,
  onLaunchSquirrel,
  onLaunchMakhraj,
  onLaunchPairs,
}) {
  const de = lang === 'de';
  const [selectedId, setSelectedId] = useState(1);
  const [filterKind, setFilterKind] = useState(null); // null | 'thick' | 'lisp' | 'variable'
  const [arSize, setArSize] = useState(() => loadTileSize());
  const [menuOpen, setMenuOpen] = useState(false);
  const [infoLetter, setInfoLetter] = useState(null);
  const menuWrapRef = useRef(null);

  useEffect(() => {
    if (!infoLetter) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setInfoLetter(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoLetter]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (e) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const selected = LETTERS.find(l => l.id === selectedId) || LETTERS[0];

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
    setArSize(prev => {
      const next = Math.max(SIZE_MIN, Math.min(SIZE_MAX, prev + delta));
      try { window.localStorage?.setItem(SIZE_KEY, String(next)); } catch { /* ignore */ }
      return next;
    });
  };

  const kindLabel = (letter) => {
    if (letter.kind === 'thick' && letter.lisp) return de ? 'Dunkel & Lispelnd' : 'Kalın & Peltek';
    if (letter.kind === 'thick') return de ? 'Dunkler Buchstabe' : 'Kalın Harf';
    if (letter.lisp) return de ? 'Lispelnd & Hell' : 'Peltek İnce';
    if (letter.kind === 'variable') return de ? 'Je nach Vokal' : 'Harekeye Göre (Râ)';
    if (letter.kind === 'ligature') return de ? 'Verbindung (Lâm + Elif)' : 'Birleşik Harf (Lâm + Elif)';
    return de ? 'Heller Buchstabe' : 'İnce Harf';
  };

  const tileClasses = (letter) => {
    const cls = ['p14-tile'];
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
    <div className="p14-live-shell" style={{ '--p14-ar-size': `${arSize}px` }}>
      <div className="p14-live-container">
        {/* Top Lesson Bar */}
        <header className="p14-live-header">
          <div className="p14-live-head-left">
            <button
              type="button"
              className="p14-head-home-btn"
              onClick={onGoHome}
              aria-label={de ? 'Startseite' : 'Anasayfa'}
              title={de ? 'Startseite' : 'Anasayfa'}
            >
              <Home size={18} aria-hidden="true" />
            </button>
            <div className="p14-live-titles">
              <h2>{de ? 'Die Buchstaben des Korans' : 'Kur’an Harfleri'}</h2>
              <span>{de ? '1. Lektion · Seite 14 · Tippe auf jeden Buchstaben' : '1. Ders · Sayfa 14 · Sesini duymak için harfe dokun'}</span>
            </div>
          </div>

          <div className="p14-live-head-right">
            <button
              type="button"
              className="p14-star-badge"
              onClick={onGoHome}
              aria-label={de ? `${completedStars} Sterne gesammelt` : `${completedStars} yıldız toplandı`}
              title={de ? `${completedStars} Sterne` : `${completedStars} Yıldız`}
            >
              <Star size={14} fill="currentColor" aria-hidden="true" />
              <span className="p14-star-num">{completedStars}</span>
              <span className="p14-star-word">{de ? 'Sterne' : 'Yıldız'}</span>
            </button>

            <div className="p14-size-group" role="group" aria-label={de ? 'Schriftgröße' : 'Harf boyutu'}>
              <button
                type="button"
                className="p14-size-btn"
                onClick={() => adjustSize(-SIZE_STEP)}
                disabled={arSize <= SIZE_MIN}
                aria-label={de ? 'Verkleinern' : 'Harfleri küçült'}
              >
                A−
              </button>
              <button
                type="button"
                className="p14-size-btn"
                onClick={() => adjustSize(SIZE_STEP)}
                disabled={arSize >= SIZE_MAX}
                aria-label={de ? 'Vergrößern' : 'Harfleri büyüt'}
              >
                A+
              </button>
            </div>

            {onSwitchToBook && (
              <button
                type="button"
                className="p14-book-view-btn"
                onClick={onSwitchToBook}
                title={de ? 'Original-Buchseite anzeigen' : 'Orijinal kitap sayfasını göster'}
              >
                <BookOpen size={15} aria-hidden="true" />
                <span>{de ? 'Buchseite' : 'Kitap Görünümü'}</span>
              </button>
            )}

            <div className="p14-settings-wrap" ref={menuWrapRef}>
              <button
                type="button"
                className="p14-settings-btn"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label={de ? 'Einstellungen' : 'Ayarlar'}
                title={de ? 'Einstellungen' : 'Ayarlar'}
                onClick={() => setMenuOpen(v => !v)}
              >
                <Settings size={16} aria-hidden="true" />
                <span>{de ? 'Menü' : 'Ayarlar'}</span>
              </button>

              {menuOpen && (
                <div className="p14-settings-popover" role="menu" aria-label={de ? 'Einstellungen' : 'Ayarlar menüsü'}>
                  {onLangChange && (
                    <div className="p14-pop-section">
                      <span className="p14-pop-label">{de ? 'Sprache' : 'Dil'}</span>
                      <div className="p14-pop-row">
                        <button
                          type="button"
                          className={`p14-pop-chip ${lang === 'tr' ? 'is-active' : ''}`}
                          aria-pressed={lang === 'tr'}
                          onClick={() => onLangChange('tr')}
                        >
                          <FlagTR circle size={16} />
                          <span>Türkçe</span>
                        </button>
                        <button
                          type="button"
                          className={`p14-pop-chip ${lang === 'de' ? 'is-active' : ''}`}
                          aria-pressed={lang === 'de'}
                          onClick={() => onLangChange('de')}
                        >
                          <FlagDE circle size={16} />
                          <span>Deutsch</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {onThemeChange && (
                    <div className="p14-pop-section">
                      <span className="p14-pop-label">{de ? 'Design' : 'Tema'}</span>
                      <div className="p14-pop-row">
                        <button
                          type="button"
                          className={`p14-pop-chip ${theme !== 'dark' ? 'is-active' : ''}`}
                          aria-pressed={theme !== 'dark'}
                          onClick={() => onThemeChange('aqua')}
                        >
                          <Sun size={15} aria-hidden="true" />
                          <span>{de ? 'Tag' : 'Gündüz'}</span>
                        </button>
                        <button
                          type="button"
                          className={`p14-pop-chip ${theme === 'dark' ? 'is-active' : ''}`}
                          aria-pressed={theme === 'dark'}
                          onClick={() => onThemeChange('dark')}
                        >
                          <Moon size={15} aria-hidden="true" />
                          <span>{de ? 'Nacht' : 'Gece'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="p14-pop-divider" />

                  {onToggleFullscreen && (
                    <button
                      type="button"
                      role="menuitem"
                      className="p14-pop-item"
                      onClick={() => {
                        onToggleFullscreen();
                        setMenuOpen(false);
                      }}
                    >
                      {fullscreen ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
                      <span>{fullscreen ? (de ? 'Vollbild verlassen' : 'Tam Ekrandan Çık') : (de ? 'Vollbild' : 'Tam Ekran')}</span>
                    </button>
                  )}

                  {onToggleFocus && (
                    <button
                      type="button"
                      role="menuitem"
                      className={`p14-pop-item ${focus ? 'is-active' : ''}`}
                      onClick={() => {
                        onToggleFocus();
                        setMenuOpen(false);
                      }}
                    >
                      <Focus size={16} aria-hidden="true" />
                      <span>{focus ? (de ? 'Fokus beenden' : 'Odak Modundan Çık') : (de ? 'Fokusmodus' : 'Odak Modu')}</span>
                    </button>
                  )}

                  {onOpenGuide && (
                    <button
                      type="button"
                      role="menuitem"
                      className="p14-pop-item"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenGuide();
                      }}
                    >
                      <CircleHelp size={16} aria-hidden="true" />
                      <span>{de ? 'Hilfe & Anleitung' : 'Yardım & Kılavuz'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Interactive Color Legend */}
        <div className="p14-legend-row" role="group" aria-label={de ? 'Farblegende' : 'Harf renk anahtarı'}>
          <button
            type="button"
            className={`p14-legend-pill is-thick ${filterKind === 'thick' ? 'is-active' : ''}`}
            aria-pressed={filterKind === 'thick'}
            onClick={() => setFilterKind(k => (k === 'thick' ? null : 'thick'))}
          >
            <span className="p14-dot red" aria-hidden="true" />
            <span>{de ? 'Dunkel (7)' : 'Kalın Harf (7)'}</span>
          </button>
          <button
            type="button"
            className={`p14-legend-pill is-lisp ${filterKind === 'lisp' ? 'is-active' : ''}`}
            aria-pressed={filterKind === 'lisp'}
            onClick={() => setFilterKind(k => (k === 'lisp' ? null : 'lisp'))}
          >
            <span className="p14-dot blue" aria-hidden="true" />
            <span>{de ? 'Lispelnd (3)' : 'Peltek (3)'}</span>
          </button>
          <button
            type="button"
            className={`p14-legend-pill is-ra ${filterKind === 'variable' ? 'is-active' : ''}`}
            aria-pressed={filterKind === 'variable'}
            onClick={() => setFilterKind(k => (k === 'variable' ? null : 'variable'))}
          >
            <span className="p14-dot green" aria-hidden="true" />
            <span>{de ? 'Râ (wechselnd)' : 'Râ (Duruma göre)'}</span>
          </button>
        </div>

        {/* Live Interactive Arabic Letters Grid (Right-to-Left natural Arabic flow!) */}
        <div className="p14-live-grid" dir="rtl" role="list" aria-label={de ? 'Arabische Buchstaben' : 'Kur’an harfleri tablosu'}>
          {LETTERS.map(letter => (
            <div
              key={letter.id}
              role="listitem"
              className={`p14-tile-wrap ${letter.id === selected.id ? 'is-selected' : ''}`}
            >
              <button
                type="button"
                className={tileClasses(letter)}
                aria-pressed={letter.id === selected.id}
                aria-label={`${letterName(letter, lang)} (${letter.char})`}
                onClick={() => handleTileClick(letter)}
              >
                <span className="p14-tile-ar font-quran" lang="ar" dir="rtl">{letter.char}</span>
              </button>
              <button
                type="button"
                className="p14-tile-info-btn"
                aria-label={de ? `Info zu ${letterName(letter, lang)}` : `${letterName(letter, lang)} hakkında bilgi`}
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

        {/* Optional Letter Info Popover Card (Opened via subtle corner info icon) */}
        {infoLetter && (
          <div
            className="p14-info-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={de ? `Info zu ${letterName(infoLetter, lang)}` : `${letterName(infoLetter, lang)} harfi bilgisi`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setInfoLetter(null);
            }}
          >
            <div className={`p14-info-card ${infoLetter.kind === 'thick' ? 'is-thick' : ''} ${infoLetter.lisp ? 'is-lisp' : ''} ${infoLetter.kind === 'variable' ? 'is-ra' : ''}`}>
              <button
                type="button"
                className="p14-info-close"
                aria-label={de ? 'Schließen' : 'Kapat'}
                onClick={() => setInfoLetter(null)}
              >
                <X size={16} aria-hidden="true" />
              </button>

              <div className="p14-info-top">
                <div className="p14-info-glyph font-quran" lang="ar" dir="rtl">
                  {infoLetter.char}
                </div>
                <div className="p14-info-titles">
                  <h3>{letterName(infoLetter, lang)}</h3>
                  <span className="p14-spotlight-kind">{kindLabel(infoLetter)}</span>
                </div>
              </div>

              <p className="p14-info-desc">
                {infoLetter.shape?.[lang]} {infoLetter.sound?.[lang]}
              </p>

              <div className="p14-info-actions">
                <button
                  type="button"
                  className="p14-info-play-btn"
                  onClick={() => playLetter(infoLetter)}
                >
                  <Volume2 size={17} aria-hidden="true" />
                  <span>{de ? 'Anhören' : 'Dinle'}</span>
                </button>
                {onLaunchMakhraj && (
                  <button
                    type="button"
                    className="p14-info-makhraj-btn"
                    onClick={() => {
                      setInfoLetter(null);
                      onLaunchMakhraj();
                    }}
                  >
                    <span>{de ? 'Im Mahradsch ansehen →' : 'Mahreçte Gör →'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quick Activity Action Bar (Prominently visible on Mobile & Tablet Portrait!) */}
        <div className="p14-live-actions" role="region" aria-label={de ? 'Spiele zu dieser Lektion' : 'Bu dersin etkinlikleri'}>
          <button type="button" className="p14-act-btn is-squirrel" onClick={onLaunchSquirrel}>
            <SquirrelMiniIcon size={17} />
            <span>{de ? 'Jagd' : 'Harf Avı'}</span>
          </button>
          <button type="button" className="p14-act-btn is-makhraj" onClick={onLaunchMakhraj}>
            <Volume2 size={17} aria-hidden="true" />
            <span>{de ? 'Mahradsch' : 'Mahreç'}</span>
          </button>
          <button type="button" className="p14-act-btn is-pairs" onClick={onLaunchPairs}>
            <Copy size={17} aria-hidden="true" />
            <span>{de ? 'Paare' : 'Eşini Bul'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
