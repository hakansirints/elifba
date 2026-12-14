import ReadingCell from '../components/ReadingCell.jsx';
import FocusNavigation, { useFocusSteps, useRowSelection } from '../components/FocusNavigation.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Grid2x2, RotateCcw, Rows3, Shuffle, Square, Volume2 } from 'lucide-react';
import { shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { MED_LESSONS } from '../data/siteMedData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-fetha-words.css';
import '../styles/site-lesson-med.css';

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

export default function LessonMedPage({
  medKey = 'elif',
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const lesson = MED_LESSONS[medKey] || MED_LESSONS.elif;
  const colCount = lesson.cols || 6;
  const activeCols = COLS.slice(0, colCount);
  const isPracticeOnly = Boolean(lesson.practiceOnly);
  const allItems = useMemo(() => lesson.rows.flat(), [lesson]);
  const itemById = (id) => allItems.find((x) => x.id === id);

  const [rows, setRows] = useState(() => lesson.rows.map((r) => [...r]));
  const [viewMode, setViewMode] = useState('row'); // 'row' | 'all'
  const { step, activeRow, flow } = useFocusSteps({ steps: 2, rows: rows.length, viewMode, practiceOnly: isPracticeOnly });
  const [readKeys, setReadKeys] = useState(() => new Set());
  const [activeWord, setActiveWord] = useRowSelection(rows, activeRow, viewMode);
  const [speakingKey, setSpeakingKey] = useState(null);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [arSize, setArSize] = useState(() => loadTileSize());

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

  const playSample = (item) => {
    if (!item?.audio) return;
    stopAutoPlay();
    stopCurrentAudio();

    playAudioFile(item.audio, {
      label: item.word,
      speed,
      presentation: 'quiet',
    });
  };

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
      playCell(activeRow, idx, currentRowWords[idx], { fromAuto: true });
      idx += 1;
      autoTimerRef.current = setTimeout(stepNext, Math.round(1250 / Math.max(0.6, speed)));
    };
    stepNext();
  };

  const playNarration = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const audioPath = lesson.narration[lang] || lesson.narration.tr;
    const label = de ? `${lesson.headerDe} · Erklärung` : `${lesson.headerTr} · Konu Anlatımı`;

    playAudioFile(audioPath, {
      label,
      speed,
      presentation: 'activity',
    });
  };

  const handleShuffle = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const flat = shuffle(rows.flat());
    const nextRows = Array.from({ length: Math.ceil(flat.length / colCount) }, (_, r) =>
      flat.slice(r * colCount, r * colCount + colCount)
    );
    setRows(nextRows);
    setReadKeys(new Set());
    setActiveWord(null);

    sfx.playStar();
  };

  const handleResetOrder = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const fresh = lesson.rows.map((r) => [...r]);
    setRows(fresh);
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

  const medIntroCards = [
    { char: 'ا', tr: '1. Üstünü uzatır', de: '1. Dehnt Fetha' },
    { char: 'ى', tr: '2. Esreyi uzatır', de: '2. Dehnt Kesra' },
    { char: 'و', tr: '3. Ötreyi uzatır', de: '3. Dehnt Damme' },
  ];

  const formulaResultItem = lesson.formulaResultWordId ? itemById(lesson.formulaResultWordId) : null;
  const thinSamples = (lesson.thinSampleIds || []).map(itemById).filter(Boolean);
  const thickSamples = (lesson.thickSampleIds || []).map(itemById).filter(Boolean);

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
              <h1>{de ? lesson.headerDe : lesson.headerTr}</h1>
              <span>{de ? lesson.subDe : lesson.subTr}</span>
            </div>
          </div>

          <div className="sf-head-right">
            {lesson.narration && (
              <button
                type="button"
                className="sr-narrate-btn"
                onClick={playNarration}
              >
                <Volume2 size={15} aria-hidden="true" />
                <span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
              </button>
            )}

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

        {/* Main Scrollable Stage */}
        <section key={step} className="sr-stage" aria-live="polite">
          {step === 0 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow">
                  {de ? lesson.step1EyebrowDe : lesson.step1EyebrowTr}
                </span>
                <h2>{de ? lesson.step1TitleDe : lesson.step1TitleTr}</h2>
                <p>{de ? lesson.step1LeadDe : lesson.step1LeadTr}</p>
              </div>

              <div className="sf-vowels-strip" dir="rtl">
                {medIntroCards.map((mc, idx) => {
                  const isNow = idx === lesson.activeMedIndex;
                  return (
                    <div key={mc.char} className={`sf-vowel-card ${isNow ? 'is-now' : ''}`}>
                      <span className="sf-vowel-glyph font-quran" lang="ar">
                        {mc.char}
                      </span>
                      <span className="sf-vowel-name">
                        {de ? mc.de : mc.tr}
                        {isNow ? (de ? ' (Jetzt)' : ' (Şimdi)') : ''}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="smed-formula" dir="rtl">
                <div className="smed-fbox">
                  <span className="smed-fbox-lbl">
                    {de ? lesson.formulaLeftLabelDe : lesson.formulaLeftLabelTr}
                  </span>
                  <span className="smed-fbox-ar font-quran" lang="ar">
                    {lesson.formulaLeftGlyph}
                  </span>
                </div>

                <span className="sr-eq-op" aria-hidden="true">+</span>

                <div className="smed-fbox is-med">
                  <span className="smed-fbox-lbl">
                    {de ? lesson.formulaRightLabelDe : lesson.formulaRightLabelTr}
                  </span>
                  <span className="smed-fbox-ar font-quran" lang="ar">
                    {lesson.formulaRightGlyph}
                  </span>
                </div>

                <span className="sr-eq-op" aria-hidden="true">=</span>

                {formulaResultItem && (
                  <button
                    type="button"
                    className="smed-fresult"
                    onClick={() => playSample(formulaResultItem)}
                  >
                    <span className="smed-fresult-lbl">
                      {de ? lesson.formulaResultLabelDe : lesson.formulaResultLabelTr}
                    </span>
                    <span className="smed-fresult-ar font-quran" lang="ar">
                      {formulaResultItem.syl[0]} ← {formulaResultItem.word}
                    </span>
                  </button>
                )}
              </div>

              {lesson.noteTr && (
                <div className="smed-rhythm-pill">
                  {de ? lesson.noteDe : lesson.noteTr}
                </div>
              )}
            </>
          )}

          {step === 1 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow is-red">
                  {de ? '2. Schritt · Hell ↔ Dunkel' : '2. Adım · İnce ↔ Kalın Uzatma'}
                </span>
                <h2>{de ? lesson.step2TitleDe : lesson.step2TitleTr}</h2>
                <p>{de ? lesson.step2LeadDe : lesson.step2LeadTr}</p>
              </div>

              <div className="smed-compare-grid">
                <div className="smed-group-box">
                  <span className="smed-group-title">
                    {de ? lesson.thinGroupDe : lesson.thinGroupTr}
                  </span>
                  <div className="smed-sample-grid" dir="rtl">
                    {thinSamples.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        className="smed-sample-card font-quran"
                        lang="ar"
                        onClick={() => playSample(it)}
                      >
                        {it.word}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="smed-group-box is-thick">
                  <span className="smed-group-title">
                    {de ? lesson.thickGroupDe : lesson.thickGroupTr}
                  </span>
                  <div className="smed-sample-grid" dir="rtl">
                    {thickSamples.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        className="smed-sample-card font-quran"
                        lang="ar"
                        onClick={() => playSample(it)}
                      >
                        {it.word}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="smed-rhythm-pill">
                {de
                  ? '1 Alif-Länge = fließende Dehnung über zwei Zählzeiten (● ━━━ ●)'
                  : '1 Elif Miktarı = İki vuruşluk akıcı uzatma (● ━━━ ●)'}
              </div>
            </>
          )}

          {step === 2 && (
            <>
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
                    <span>{de ? `Zeile für Zeile (${colCount})` : `Satır Satır (${colCount})`}</span>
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
                    <span>{de ? `Tabelle (${rows.length}×${colCount})` : `Tam Tablo (${rows.length}×${colCount})`}</span>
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

              {/* Syllable Breakdown (Med Syllable Grouped Together) */}
              {activeWord && (
                <div className="sfw-breakdown-box" dir="rtl">
                  <span className="sfw-breakdown-label">
                    {de ? 'Silben:' : 'Heceleme:'}
                  </span>
                  <div className="sfw-breakdown-parts">
                    {activeWord.syl.map((s, i) => {
                      const isMed = activeWord.medIdx.includes(i);
                      return (
                        <React.Fragment key={i}>
                          <span
                            className={`sfw-part-chip font-quran ${isMed ? 'smed-part-med' : ''}`}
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
                <>
                  <div className="sm-row-head">
                    <div className="sm-row-badge">
                      <span className="sm-row-pill">
                        {de ? `Zeile ${activeRow + 1} / ${rows.length}` : `${activeRow + 1}. Satır / ${rows.length}`}
                      </span>
                      <span className="sm-row-sub">
                        {readKeys.size} / {allItems.length} {de ? 'gelesen' : 'okundu'}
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
                      const isDone = readKeys.has(key);
                      const isSpeaking = speakingKey === key;

                      return (
                        <ReadingCell
                          key={item.id + '-' + c}
                          className="sfw-word-card"
                          column={COLS[c]}
                          done={isDone}
                          speaking={isSpeaking}
                          aria-label={item.word}
                          onClick={() => playCell(activeRow, c, item)}
                        >
                          <span className="sfw-word-ar font-quran" lang="ar">
                            {item.word}
                          </span>
                        </ReadingCell>
                      );
                    })}
                  </div>

                </>
              ) : (
                <div className="sm-table-wrap">
                  <div
                    className="sm-table-head"
                    style={{ gridTemplateColumns: `30px repeat(${colCount}, minmax(0, 1fr))` }}
                    dir="rtl"
                    aria-hidden="true"
                  >
                    <span>#</span>
                    {activeCols.map((col) => (
                      <span key={col}>{col}</span>
                    ))}
                  </div>
                  {rows.map((rowArr, r) => (
                    <div
                      key={r}
                      className="sm-table-row"
                      style={{ gridTemplateColumns: `30px repeat(${colCount}, minmax(0, 1fr))` }}
                      dir="rtl"
                    >
                      <span className="sm-row-num">{r + 1}</span>
                      {rowArr.map((item, c) => {
                        const key = `${r}-${c}`;
                        const isDone = readKeys.has(key);
                        const isSpeaking = speakingKey === key;
                        return (
                          <ReadingCell
                            key={item.id + '-' + c}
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
            </>
          )}
        </section>

      </div>
    </div>
    <FocusNavigation flow={flow} stop={stopAutoPlay} />
  </>);
}
