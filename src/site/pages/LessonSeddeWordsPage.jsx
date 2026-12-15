import LessonContentNavigation from '../components/LessonContentNavigation.jsx';
import ReadingRows, { useReadingStride, useRowPlayback } from '../components/ReadingRows.jsx';
import ReadingCell from '../components/ReadingCell.jsx';
import FocusNavigation, { useFocusSteps, useRowSelection } from '../components/FocusNavigation.jsx';
import React, { useMemo, useState } from 'react';
import { Grid2x2, RotateCcw, Rows3, Shuffle } from 'lucide-react';
import { shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { SEDDE_WORD_ROWS } from '../data/siteSeddeData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-fetha-words.css';
import '../styles/site-lesson-med.css';
import '../styles/site-lesson-cezim.css';
import '../styles/site-lesson-sedde.css';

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

function getRowLevel(rowIdx, de) {
  if (rowIdx === 0) return de ? 'Einstieg · 2 Buchstaben' : 'Başlangıç · 2 Harfli Şeddeli';
  if (rowIdx <= 2) return de ? 'Mittel · 3–4 Buchstaben' : 'Orta · 3–4 Harfli Kelimeler';
  return de ? 'Fortgeschritten · Schedde + Dschezm' : 'İleri · Şedde + Cezim / Med';
}

export default function LessonSeddeWordsPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const allItems = useMemo(() => SEDDE_WORD_ROWS.flat(), []);

  const [rows, setRows] = useState(() => SEDDE_WORD_ROWS.map((r) => [...r]));
  const [isShuffled, setIsShuffled] = useState(false);
  const [viewMode, setViewMode] = useState('row'); // 'row' | 'all'
  const [arSize, setArSize] = useState(() => loadTileSize());
  const stride = useReadingStride(rows, arSize);
  const { activeRow, flow } = useFocusSteps({ rows: rows.length, stride, viewMode });
  const [readKeys, setReadKeys] = useState(() => new Set());
  const [activeWord, setActiveWord] = useRowSelection(rows, activeRow, viewMode, stride);

  const { playingRow, speakingKey, setSpeakingKey, speakTimerRef, stopAutoPlay, toggleRow } =
    useRowPlayback(rows, speed, stride);

  const playCell = (r, c, item, { fromAuto = false } = {}) => {
    if (!item) return;
    if (!fromAuto) stopAutoPlay();
    stopCurrentAudio();

    const key = `${r}-${c}`;
    setReadKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    setActiveWord(item);
    setSpeakingKey(key);

    if (item.audio) {
      playAudioFile(item.audio, {
        label: item.word,
        speed,
        presentation: 'quiet',
      });
    }

    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    speakTimerRef.current = setTimeout(() => {
      setSpeakingKey((curr) => (curr === key ? null : curr));
    }, 650);
  };

  const handleShuffle = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const flat = shuffle(rows.flat());
    const nextRows = Array.from({ length: 5 }, (_, r) => flat.slice(r * 6, r * 6 + 6));
    setRows(nextRows);
    setIsShuffled(true);
    setReadKeys(new Set());
    setActiveWord(null);
    sfx.playStar();
  };

  const handleResetOrder = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const fresh = SEDDE_WORD_ROWS.map((r) => [...r]);
    setRows(fresh);
    setIsShuffled(false);
    setReadKeys(new Set());
    setActiveWord(null);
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

  return (<>
    <div
      className="sf-shell"
      style={{ '--sf-ar-size': `${arSize}px`, '--sm-ar-size': `${arSize}px` }}
    >
      <div className="sf-container">
        {/* Top Lesson Bar */}
        <header className="sf-header">
          <div className="sf-head-left">

            <div className="sf-titles">
              <h1>{de ? 'Übungen mit Schedde' : 'Şedde · Okuma Örnekleri'}</h1>
              <span>
                {de
                  ? '30 Wörter · Live-Zerlegung der doppelten Buchstaben'
                  : '30 kelime · Canlı şedde açılımlı okuma pratiği'}
              </span>
            </div>
          </div>

          <div className="sf-head-right">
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

        {/* Main Scrollable Practice Stage */}
        <LessonContentNavigation flow={flow} stop={stopAutoPlay} />
        <section key={activeRow} className="sr-stage lesson-compact" aria-live="polite">
          <div className="smed-practice-bar">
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
                <span>{de ? 'Zeile für Zeile (6)' : 'Satır Satır (6 Kelime)'}</span>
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
                <span>{de ? 'Tabelle (5×6)' : 'Tam Tablo (5×6)'}</span>
              </button>
            </div>

            <div className="sm-tool-actions">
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
          </div>

          {/* Live Şedde Decomposition Strip */}
          {activeWord && (
            <div className="sfw-breakdown-box" dir="rtl">
              <span className="sfw-breakdown-label">
                {de ? 'Zerlegung:' : 'Şedde Açılımı:'}
              </span>
              <div className="sfw-breakdown-parts">
                {activeWord.syl.map((s, i) => {
                  const isDoubled = activeWord.seddeIdx.includes(i);
                  return (
                    <React.Fragment key={i}>
                      <span
                        className={`sfw-part-chip font-quran ${isDoubled ? 'ssed-part-doubled' : ''}`}
                        lang="ar"
                      >
                        {s}
                      </span>
                      {i < activeWord.syl.length - 1 && (
                        <span className="sfw-part-op" aria-hidden="true">+</span>
                      )}
                    </React.Fragment>
                  );
                })}
                <span className="sfw-part-op" aria-hidden="true">=</span>
                <span className="sfw-part-result font-quran" lang="ar">
                  {activeWord.word}
                </span>
              </div>
            </div>
          )}

          {viewMode === 'row' ? (
            <ReadingRows rows={rows} activeRow={activeRow} de={de} stride={stride}
              readKeys={readKeys} speakingKey={speakingKey} playingRow={playingRow}
              onPlay={playCell} onListen={index => toggleRow(index, playCell)} level={isShuffled ? undefined : getRowLevel} />
          ) : (
            <div className="sm-table-wrap">
              <div
                className="sm-table-head"
                style={{ gridTemplateColumns: '30px repeat(6, minmax(0, 1fr))' }}
                dir="rtl"
                aria-hidden="true"
              >
                <span>#</span>
                {COLS.map((col) => (
                  <span key={col}>{col}</span>
                ))}
              </div>
              {rows.map((rowArr, r) => (
                <div
                  key={r}
                  className="sm-table-row"
                  style={{ gridTemplateColumns: '30px repeat(6, minmax(0, 1fr))' }}
                  dir="rtl"
                >
                  <span className="sm-row-num">{r + 1}</span>
                  {rowArr.map((item, c) => {
                    const key = `${r}-${c}`;
                    const isDone = readKeys.has(key);
                    const isSpeaking = speakingKey === key;
                    return (
                      <ReadingCell
                        key={`${item.id}-${c}`}
                        className="sfw-table-cell font-quran"
                        done={isDone}
                        speaking={isSpeaking}
                        aria-label={item.word}
                        onClick={() => playCell(r, c, item)}
                      >
                        <span lang="ar">{item.word}</span>
                      </ReadingCell>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
    <FocusNavigation stop={stopAutoPlay} />
  </>);
}
