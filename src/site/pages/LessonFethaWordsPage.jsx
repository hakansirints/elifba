import LessonLayout from '../components/LessonLayout.jsx';
import LessonContentNavigation from '../components/LessonContentNavigation.jsx';
import ReadingCell from '../components/ReadingCell.jsx';
import FocusNavigation, { useFocusSteps, useRowSelection } from '../components/FocusNavigation.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { Grid2x2, Palette, RotateCcw, Rows3, Shuffle, Sparkles, Square, Volume2 } from 'lucide-react';
import { shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { VOWEL_LESSONS } from '../data/siteVowelsData.js';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-fetha-words.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';
const COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const THICK_SET = new Set(['خ', 'ص', 'ض', 'ط', 'ظ', 'غ', 'ق']);
const VOWEL_MARKS = new Set(['َ', 'ِ', 'ُ']);

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return SIZE_DEFAULT;
}

function renderColoredArabic(text, enabled) {
  if (!enabled) return text;
  const chars = Array.from(text);
  const chunks = [];
  for (let i = 0; i < chars.length; i += 1) {
    const base = chars[i];
    const mark = VOWEL_MARKS.has(chars[i + 1]) ? chars[i + 1] : '';
    if (mark) i += 1;
    const chunk = base + mark;
    const cls = THICK_SET.has(base)
      ? 'sm-ar-thick'
      : base === 'ر'
        ? 'sm-ar-ra'
        : undefined;
    chunks.push(
      cls ? (
        <span key={i} className={cls}>
          {chunk}
        </span>
      ) : (
        <React.Fragment key={i}>{chunk}</React.Fragment>
      )
    );
  }
  return chunks;
}

export default function LessonFethaWordsPage({
  vowelKey = 'ustun',
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const lesson = VOWEL_LESSONS[vowelKey] || VOWEL_LESSONS.ustun;
  const sourceRows = lesson.wordRows;
  const tableOnly = vowelKey === 'ustun';

  const [rows, setRows] = useState(() => sourceRows.map((r) => [...r]));
  const [viewMode, setViewMode] = useState('row'); // 'row' | 'all'
  const activeView = tableOnly ? 'all' : viewMode;
  const { activeRow, flow } = useFocusSteps({ rows: rows.length, viewMode: activeView });
  const [thickHighlight, setThickHighlight] = useState(true);
  const [showSplit, setShowSplit] = useState(true);
  const [checkedKeys, setCheckedKeys] = useState(() => new Set());
  const [activeWord, setActiveWord] = useRowSelection(rows, activeRow, activeView);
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

  const playWord = (r, c, item, { fromAuto = false } = {}) => {
    if (!item) return;
    if (!fromAuto) stopAutoPlay();
    stopCurrentAudio();

    const key = `${r}-${c}`;
    setCheckedKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    setActiveWord(item);
    setSpeakingKey(key);
    if (!tableOnly) setStatusLabel(`${r + 1}-${COLS[c]} · ${item.word}`);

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
    }, 620);
  };

  const handleTogglePlayRow = () => {
    if (autoPlaying) {
      stopAutoPlay();
      stopCurrentAudio();
      return;
    }
    setAutoPlaying(true);
    const currentRowWords = rows[activeRow];
    let idx = 0;

    const stepNext = () => {
      if (idx >= currentRowWords.length) {
        stopAutoPlay();
        return;
      }
      playWord(activeRow, idx, currentRowWords[idx], { fromAuto: true });
      idx += 1;
      autoTimerRef.current = setTimeout(stepNext, Math.round(1150 / Math.max(0.6, speed)));
    };

    stepNext();
  };

  const handleShuffle = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const flat = shuffle(rows.flat());
    const nextRows = Array.from({ length: 7 }, (_, r) => flat.slice(r * 6, r * 6 + 6));
    setRows(nextRows);
    setCheckedKeys(new Set());
    setActiveWord(null);
    if (!tableOnly) setStatusLabel(de ? 'Wörter neu gemischt' : 'Kelimeler yeniden karıştırıldı');
    sfx.playStar();
  };

  const handleResetOrder = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const fresh = sourceRows.map((r) => [...r]);
    setRows(fresh);
    setCheckedKeys(new Set());
    setActiveWord(null);
    if (!tableOnly) setStatusLabel(de ? 'Originalreihenfolge wiederhergestellt' : 'Orijinal sıraya dönüldü');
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

  const totalWords = 42;
  const readCount = checkedKeys.size;
  const progressPct = Math.round((readCount / totalWords) * 100);
  const activeRowReadCount = rows[activeRow].filter((_, c) => checkedKeys.has(`${activeRow}-${c}`)).length;

  const settings = (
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
  );

  const tableActions = (<>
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
  </>);

  const content = (<>
    {/* Mode & Tool Bar */}
    {!tableOnly && (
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
            <span>{de ? 'Gesamttabelle (7×6)' : 'Tam Tablo (7×6)'}</span>
          </button>
        </div>

        <details className="sfw-tools">
          <summary>{de ? 'Optionen' : 'Seçenekler'}</summary>
          <div className="sm-tool-actions">
            <button
              type="button"
              className={`sm-tool-btn ${thickHighlight ? 'is-on' : ''}`}
              aria-pressed={thickHighlight}
              onClick={() => setThickHighlight((v) => !v)}
            >
              <Palette size={14} aria-hidden="true" />
              <span>
                {thickHighlight
                  ? de
                    ? 'Farbhilfe: An'
                    : 'Kalın Vurgu: Açık'
                  : de
                    ? 'Farbhilfe: Aus'
                    : 'Kalın Vurgu: Kapalı'}
              </span>
            </button>

            <button
              type="button"
              className={`sm-tool-btn ${showSplit ? 'is-on' : ''}`}
              aria-pressed={showSplit}
              onClick={() => setShowSplit((v) => !v)}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>
                {showSplit
                  ? de
                    ? 'Zerlegen: An'
                    : 'Heceleme: Açık'
                  : de
                    ? 'Zerlegen: Aus'
                    : 'Heceleme: Kapalı'}
              </span>
            </button>

            {tableActions}
          </div>
        </details>
      </section>
    )}

    {/* Progress + Live Word Breakdown */}
    <section className="sfw-breakdown-wrap">
      <div className="sfw-progress-top">
        <div className="sm-progress-left">
          <span className="sm-progress-text">
            {readCount} / {totalWords} {de ? 'gelesen' : 'okundu'}
          </span>
          <div className="sm-progress-track">
            <div className="sm-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
        {!tableOnly && (
          <span className="sm-status-msg">
            {statusLabel
              ? `🔊 ${statusLabel}`
              : de
                ? 'Von rechts nach links (A → F) lesen'
                : 'Sağdan sola (A → F) oku ve dokun'}
          </span>
        )}
      </div>

      {!tableOnly && showSplit && activeWord && (
        <div className="sfw-breakdown-box" dir="rtl">
          <span className="sfw-breakdown-label">
            {de ? 'Buchstaben einzeln:' : 'Kelime Çözümleme:'}
          </span>
          <div className="sfw-breakdown-parts">
            {activeWord.parts.map((part, i) => (
              <React.Fragment key={i}>
                <span className="sfw-part-chip font-quran" lang="ar">
                  {renderColoredArabic(part, thickHighlight)}
                </span>
                {i < activeWord.parts.length - 1 && (
                  <span className="sfw-part-op" aria-hidden="true">+</span>
                )}
              </React.Fragment>
            ))}
            <span className="sfw-part-op" aria-hidden="true">=</span>
            <span className="sfw-part-result font-quran" lang="ar">
              {renderColoredArabic(activeWord.word, thickHighlight)}
            </span>
          </div>
        </div>
      )}
    </section>

    {/* Main Scrollable Reading Stage */}
    {!tableOnly && <LessonContentNavigation flow={flow} stop={stopAutoPlay} />}
    <section className="sm-stage">
      {activeView === 'row' ? (
        <>
          <div className="sm-row-head">
            <div className="sm-row-badge">
              <span className="sm-row-pill">
                {de ? `Zeile ${activeRow + 1} / 7` : `${activeRow + 1}. Satır / 7`}
              </span>
              <span className="sm-row-sub">
                {activeRowReadCount} / 6 {de ? 'gelesen' : 'okundu'}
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

          <div className="sfw-word-grid" dir="rtl">
            {rows[activeRow].map((item, c) => {
              const key = `${activeRow}-${c}`;
              const isDone = checkedKeys.has(key);
              const isSpeaking = speakingKey === key;

              return (
                <ReadingCell
                  key={item.id + '-' + c}
                  className="sfw-word-card"
                  column={COLS[c]}
                  done={isDone}
                  speaking={isSpeaking}
                  aria-label={item.word}
                  onClick={() => playWord(activeRow, c, item)}
                >
                  <span className="sfw-word-ar font-quran" lang="ar">
                    {renderColoredArabic(item.word, thickHighlight)}
                  </span>
                </ReadingCell>
              );
            })}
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
              {rowArr.map((item, c) => {
                const key = `${r}-${c}`;
                const isDone = checkedKeys.has(key);
                const isSpeaking = speakingKey === key;

                return (
                  <ReadingCell
                    key={item.id + '-' + c}
                    className="sfw-table-cell font-quran"
                    done={isDone}
                    speaking={isSpeaking}
                    aria-label={item.word}
                    onClick={() => playWord(r, c, item)}
                  >
                    <span lang="ar">
                      {renderColoredArabic(item.word, thickHighlight)}
                    </span>
                  </ReadingCell>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </section>
  </>);

  return (<>
    <div className={tableOnly ? 'sm-shell sfw-table-only' : 'sm-shell'} style={{ '--sm-ar-size': `${arSize}px` }}>
      <div className="sm-container">
        {tableOnly ? (
          <LessonLayout sectionId={1} lang={lang} title={de ? lesson.wordsTitleDe : lesson.wordsTitleTr}
            description={de ? 'Erst selbst lesen, dann zum Anhören antippen' : 'Önce kendin oku, sonra kelimeye dokunup dinle'}
            settings={settings} actions={<div className="sm-tool-actions">{tableActions}</div>}>
            {content}
          </LessonLayout>
        ) : (<>
          <header className="sm-header">
            <div className="sm-head-left">

              <div className="sm-titles">
                <h1>{de ? lesson.wordsTitleDe : lesson.wordsTitleTr}</h1>
                <span>
                  {de
                    ? '42 Wörter · Erst selbst lesen, dann zum Prüfen antippen'
                    : '42 kelime · Önce kendin oku, sonra kelimeye dokunup dinle'}
                </span>
              </div>
            </div>

            <div className="sm-head-right">
              {settings}
            </div>
          </header>
          {content}
        </>)}
      </div>
    </div>
    <FocusNavigation stop={stopAutoPlay} />
  </>);
}
