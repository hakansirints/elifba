import { useLessonState } from '../utils/lessonState.js';
import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Grid2x2,
  Home,
  Palette,
  RotateCcw,
  Rows3,
  Shuffle,
  Square,
  Volume2,
} from 'lucide-react';
import { BOOK_ROWS, letterById, shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-mixed.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';
const COLS = ['A', 'B', 'C', 'D', 'E', 'F'];

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return SIZE_DEFAULT;
}

export default function LessonMixedReadingPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onGoHome,
  onNext,
  nextLabel,
  onOpenLettersTable,
  onOpenRules,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const [rows, setRows] = useLessonState('rows', () => BOOK_ROWS.map((r) => [...r]));
  const [viewMode, setViewMode] = useLessonState('viewMode', 'row'); // 'row' | 'all'
  const [activeRow, setActiveRow] = useLessonState('activeRow', 0);
  const [colorHints, setColorHints] = useLessonState('colorHints', true);
  const [checkedKeys, setCheckedKeys] = useLessonState('checkedKeys', () => new Set());
  const [speakingKey, setSpeakingKey] = useState(null);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [arSize, setArSize] = useState(() => loadTileSize());
  const [statusLabel, setStatusLabel] = useState('');

  const autoTimerRef = useRef(null);
  const speakTimerRef = useRef(null);

  const stopAutoPlay = () => {
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    setAutoPlaying(false);
    setSpeakingKey(null);
  };

  useEffect(() => {
    return () => {
      stopAutoPlay();
      stopCurrentAudio();
    };
  }, []);

  const playCell = (r, c, id, { fromAuto = false } = {}) => {
    const letter = letterById(id);
    if (!letter) return;
    if (!fromAuto) stopAutoPlay();
    stopCurrentAudio();

    const key = `${r}-${c}`;
    setCheckedKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    setSpeakingKey(key);
    setStatusLabel(`${r + 1}-${COLS[c]} · ${letter.char}`);

    if (letter.audio) {
      playAudioFile(letter.audio, {
        label: letter.char,
        speed,
        presentation: 'quiet',
      });
    }

    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    speakTimerRef.current = setTimeout(() => {
      setSpeakingKey((curr) => (curr === key ? null : curr));
    }, 520);
  };

  const handleTogglePlayRow = () => {
    if (autoPlaying) {
      stopAutoPlay();
      stopCurrentAudio();
      return;
    }
    setAutoPlaying(true);
    const currentRowLetters = rows[activeRow];
    let idx = 0;

    const stepNext = () => {
      if (idx >= currentRowLetters.length) {
        stopAutoPlay();
        return;
      }
      playCell(activeRow, idx, currentRowLetters[idx], { fromAuto: true });
      idx += 1;
      autoTimerRef.current = setTimeout(stepNext, Math.round(920 / Math.max(0.6, speed)));
    };

    stepNext();
  };

  const handleShuffle = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const flat = shuffle(rows.flat());
    const nextRows = Array.from({ length: 10 }, (_, r) => flat.slice(r * 6, r * 6 + 6));
    setRows(nextRows);
    setCheckedKeys(new Set());
    setStatusLabel(de ? 'Buchstaben neu gemischt' : 'Harfler yeniden karıştırıldı');
    sfx.playStar();
  };

  const handleResetOrder = () => {
    stopAutoPlay();
    stopCurrentAudio();
    setRows(BOOK_ROWS.map((r) => [...r]));
    setCheckedKeys(new Set());
    setStatusLabel(de ? 'Originalreihenfolge wiederhergestellt' : 'Orijinal sıraya dönüldü');
    sfx.playStar();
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

  const glyphColorClass = (letter) => {
    if (!colorHints || !letter) return '';
    if (letter.kind === 'thick') return 'sm-ar-thick';
    if (letter.kind === 'variable') return 'sm-ar-ra';
    return '';
  };

  const totalCells = 60;
  const readCount = checkedKeys.size;
  const progressPct = Math.round((readCount / totalCells) * 100);
  const activeRowReadCount = rows[activeRow].filter((_, c) => checkedKeys.has(`${activeRow}-${c}`)).length;

  return (
    <div className="sm-shell" style={{ '--sm-ar-size': `${arSize}px` }}>
      <div className="sm-container">
        {/* Top Lesson Bar */}
        <header className="sm-header">
          <div className="sm-head-left">
            <button
              type="button"
              className="sm-home-btn"
              onClick={onGoHome}
              aria-label={de ? 'Startseite' : 'Anasayfa'}
              title={de ? 'Startseite' : 'Anasayfa'}
            >
              <Home size={18} aria-hidden="true" />
            </button>
            <div className="sm-titles">
              <h1>{de ? 'Gemischtes Lesen' : 'Kur’an Harfleri · Karışık Okuma'}</h1>
              <span>
                {de
                  ? '3. Lektion · Erst selbst lesen, dann zum Prüfen antippen'
                  : '3. Ders · Önce kendin oku, sonra harfe dokunup sesle kontrol et'}
              </span>
            </div>
          </div>

          <div className="sm-head-right">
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

        {/* Mode & Pedagogical Tool Bar */}
        <section className="sm-toolbar" aria-label={de ? 'Leseoptionen' : 'Okuma seçenekleri'}>
          <div className="sm-mode-switch" role="group" aria-label={de ? 'Ansicht' : 'Görünüm'}>
            <button
              type="button"
              className={`sm-mode-btn ${viewMode === 'row' ? 'is-active' : ''}`}
              aria-pressed={viewMode === 'row'}
              onClick={() => {
                stopAutoPlay();
                setViewMode('row');
              }}
            >
              <Rows3 size={14} aria-hidden="true" />
              <span>{de ? 'Zeile für Zeile (6)' : 'Satır Satır (6 Harf)'}</span>
            </button>
            <button
              type="button"
              className={`sm-mode-btn ${viewMode === 'all' ? 'is-active' : ''}`}
              aria-pressed={viewMode === 'all'}
              onClick={() => {
                stopAutoPlay();
                setViewMode('all');
              }}
            >
              <Grid2x2 size={14} aria-hidden="true" />
              <span>{de ? 'Gesamttabelle (10×6)' : 'Tam Tablo (10×6)'}</span>
            </button>
          </div>

          <div className="sm-tool-actions">
            <button
              type="button"
              className={`sm-tool-btn ${colorHints ? 'is-on' : ''}`}
              aria-pressed={colorHints}
              onClick={() => setColorHints((v) => !v)}
            >
              <Palette size={14} aria-hidden="true" />
              <span>
                {colorHints
                  ? de
                    ? 'Farbhilfe: An'
                    : 'Renk İpucu: Açık'
                  : de
                    ? 'Farbhilfe: Aus'
                    : 'Renk İpucu: Kapalı'}
              </span>
            </button>

            <button type="button" className="sm-tool-btn" onClick={handleShuffle}>
              <Shuffle size={14} aria-hidden="true" />
              <span>{de ? 'Mischen' : 'Karıştır'}</span>
            </button>

            <button
              type="button"
              className="sm-tool-btn"
              onClick={handleResetOrder}
              aria-label={de ? 'Originalreihenfolge' : 'Orijinal sıraya dön'}
              title={de ? 'Originalreihenfolge' : 'Orijinal sıraya dön'}
            >
              <RotateCcw size={14} aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Progress Summary */}
        <div className="sm-progress-bar-wrap">
          <div className="sm-progress-left">
            <span className="sm-progress-text">
              {readCount} / {totalCells} {de ? 'geprüft' : 'sesle kontrol edildi'}
            </span>
            <div className="sm-progress-track">
              <div className="sm-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          <span className="sm-status-msg">
            {statusLabel
              ? `🔊 ${statusLabel}`
              : de
                ? 'Von rechts nach links (A → F) lesen'
                : 'Sağdan sola (A → F) oku ve dokun'}
          </span>
        </div>

        {/* Main Reading Stage */}
        <section className="sm-stage">
          {viewMode === 'row' ? (
            <>
              <div className="sm-row-head">
                <div className="sm-row-badge">
                  <span className="sm-row-pill">
                    {de ? `Zeile ${activeRow + 1} / 10` : `${activeRow + 1}. Satır / 10`}
                  </span>
                  <span className="sm-row-sub">
                    {activeRowReadCount} / 6 {de ? 'geprüft' : 'sesle kontrol edildi'}
                  </span>
                </div>

                <button
                  type="button"
                  className="sm-play-row-btn"
                  onClick={handleTogglePlayRow}
                >
                  {autoPlaying ? (
                    <>
                      <Square size={14} aria-hidden="true" />
                      <span>{de ? 'Stoppen' : 'Durdur'}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 size={15} aria-hidden="true" />
                      <span>{de ? 'Zeile anhören' : 'Satırı Sırayla Dinle'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="sm-row-grid" dir="rtl" role="list">
                {rows[activeRow].map((id, c) => {
                  const letter = letterById(id);
                  if (!letter) return null;
                  const key = `${activeRow}-${c}`;
                  const isDone = checkedKeys.has(key);
                  const isSpeaking = speakingKey === key;

                  return (
                    <button
                      key={key}
                      type="button"
                      role="listitem"
                      className={`sm-card ${isDone ? 'is-done' : ''} ${isSpeaking ? 'is-speaking' : ''}`}
                      aria-label={letter.char}
                      onClick={() => playCell(activeRow, c, id)}
                    >
                      <span className="sm-col-tag">{COLS[c]}</span>
                      {isDone && (
                        <span className="sm-check-tag" aria-hidden="true">
                          <Check size={14} />
                        </span>
                      )}
                      <span
                        className={`sm-card-ar font-quran ${glyphColorClass(letter)}`}
                        lang="ar"
                      >
                        {letter.char}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="sm-row-nav">
                <button
                  type="button"
                  className="sm-nav-btn sm-nav-prev"
                  disabled={activeRow === 0}
                  onClick={() => {
                    stopAutoPlay();
                    setActiveRow((r) => Math.max(0, r - 1));
                  }}
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>{de ? 'Vorherige' : 'Önceki Satır'}</span>
                </button>

                <div className="sm-jump-list" role="group" aria-label={de ? 'Zeilenauswahl' : 'Satır seçimi'}>
                  {rows.map((rowArr, idx) => {
                    const rowComplete = rowArr.every((_, cc) => checkedKeys.has(`${idx}-${cc}`));
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`sm-jump-btn ${idx === activeRow ? 'is-active' : rowComplete ? 'is-done' : ''}`}
                        aria-current={idx === activeRow ? 'step' : undefined}
                        onClick={() => {
                          stopAutoPlay();
                          setActiveRow(idx);
                        }}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                {activeRow < 9 ? (
                  <button
                    type="button"
                    className="sm-nav-btn sm-nav-next"
                    onClick={() => {
                      stopAutoPlay();
                      sfx.playStar();
                      setActiveRow((r) => Math.min(9, r + 1));
                    }}
                  >
                    <span>{de ? 'Nächste' : 'Sonraki Satır'}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="sm-nav-btn sm-nav-next"
                    onClick={() => {
                      stopAutoPlay();
                      sfx.playStar();
                      if (onNext) onNext();
                      else onGoHome?.();
                    }}
                  >
                    {onNext ? (
                      <>
                        <span>{nextLabel || (de ? 'Nächste Lektion' : 'Sonraki Ders')}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <Check size={15} aria-hidden="true" />
                        <span>{de ? 'Startseite' : 'Anasayfa'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="sm-table-wrap">
              <div className="sm-table-head" dir="rtl" aria-hidden="true">
                <span>#</span>
                {COLS.map((col) => (
                  <span key={col}>{col}</span>
                ))}
              </div>
              {rows.map((rowArr, r) => (
                <div key={r} className="sm-table-row" dir="rtl">
                  <span className="sm-row-num">{r + 1}</span>
                  {rowArr.map((id, c) => {
                    const letter = letterById(id);
                    if (!letter) return null;
                    const key = `${r}-${c}`;
                    const isDone = checkedKeys.has(key);
                    const isSpeaking = speakingKey === key;

                    return (
                      <button
                        key={key}
                        type="button"
                        className={`sm-cell font-quran ${isDone ? 'is-done' : ''} ${isSpeaking ? 'is-speaking' : ''} ${glyphColorClass(letter)}`}
                        aria-label={letter.char}
                        onClick={() => playCell(r, c, id)}
                      >
                        <span lang="ar">{letter.char}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
