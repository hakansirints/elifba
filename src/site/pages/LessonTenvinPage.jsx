import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Grid2x2,
  Home,
  RotateCcw,
  Rows3,
  Shuffle,
  Square,
  Volume2,
} from 'lucide-react';
import { shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { TENVIN_LESSONS } from '../data/siteTenvinData.js';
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

export default function LessonTenvinPage({
  tenvinKey = 'ustun',
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onGoHome,
  onNavigate,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const lesson = TENVIN_LESSONS[tenvinKey] || TENVIN_LESSONS.ustun;
  const allItems = useMemo(() => lesson.rows.flat(), [lesson]);
  const itemById = (id) => allItems.find((x) => x.id === id);

  const stepMeta = [
    { id: 'rule', tr: '1. Tenvin Kuralı', de: '1. Tenwin-Regel' },
    { id: 'compare', tr: '2. İnce ↔ Kalın Ses', de: '2. Hell ↔ Dumpf' },
    { id: 'practice', tr: `3. ${allItems.length} Kelimeyi Oku`, de: `3. ${allItems.length} Wörter` },
  ];

  const [step, setStep] = useState(0);
  const [rows, setRows] = useState(() => lesson.rows.map((r) => [...r]));
  const [viewMode, setViewMode] = useState('row');
  const [activeRow, setActiveRow] = useState(0);
  const [readKeys, setReadKeys] = useState(() => new Set());
  const [activeWord, setActiveWord] = useState(() => lesson.rows[0][0]);
  const [speakingKey, setSpeakingKey] = useState(null);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [arSize, setArSize] = useState(() => loadTileSize());
  const [lastPlayed, setLastPlayed] = useState('');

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
    setLastPlayed(item.word);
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
    setLastPlayed(`${r + 1}-${COLS[c]} · ${item.word}`);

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
    setLastPlayed(label);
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
    const nextRows = Array.from({ length: 5 }, (_, r) => flat.slice(r * 6, r * 6 + 6));
    setRows(nextRows);
    setReadKeys(new Set());
    setActiveWord(nextRows[0][0]);
    setLastPlayed(de ? 'Wörter neu gemischt' : 'Kelimeler yeniden karıştırıldı');
    sfx.playStar();
  };

  const handleResetOrder = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const fresh = lesson.rows.map((r) => [...r]);
    setRows(fresh);
    setReadKeys(new Set());
    setActiveWord(fresh[0][0]);
    setLastPlayed(de ? 'Originalreihenfolge' : 'Orijinal sıraya dönüldü');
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

  const goStep = (nextIdx) => {
    stopAutoPlay();
    const clamped = Math.max(0, Math.min(stepMeta.length - 1, nextIdx));
    if (clamped === step) return;
    sfx.playStar();
    setStep(clamped);
  };

  const tenvinStrip = [
    { glyph: 'ـً', tr: '1. İki Üstün', de: '1. Doppel-Fetha' },
    { glyph: 'ـٍ', tr: '2. İki Esre', de: '2. Doppel-Kesra' },
    { glyph: 'ـٌ', tr: '3. İki Ötre', de: '3. Doppel-Damme' },
  ];

  const formulaResultItem = itemById(lesson.formulaResultWordId);
  const thinSamples = lesson.thinSampleIds.map(itemById).filter(Boolean);
  const thickSamples = lesson.thickSampleIds.map(itemById).filter(Boolean);

  return (
    <div
      className="sf-shell"
      style={{ '--sf-ar-size': `${arSize}px`, '--sm-ar-size': `${arSize}px` }}
    >
      <div className="sf-container">
        <header className="sf-header">
          <div className="sf-head-left">
            <button
              type="button"
              className="sf-home-btn"
              onClick={onGoHome}
              aria-label={de ? 'Startseite' : 'Anasayfa'}
              title={de ? 'Startseite' : 'Anasayfa'}
            >
              <Home size={18} aria-hidden="true" />
            </button>
            <div className="sf-titles">
              <h1>{de ? lesson.headerDe : lesson.headerTr}</h1>
              <span>{de ? lesson.subDe : lesson.subTr}</span>
            </div>
          </div>

          <div className="sf-head-right">
            <button type="button" className="sr-narrate-btn" onClick={playNarration}>
              <Volume2 size={15} aria-hidden="true" />
              <span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
            </button>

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

        <nav className="sr-stepper" aria-label={de ? 'Lernschritte' : 'Öğrenme adımları'}>
          <div className="sr-stepper-top">
            <span className="sr-step-count">
              {de ? `Schritt ${step + 1} / ${stepMeta.length}` : `Adım ${step + 1} / ${stepMeta.length}`}
            </span>
            <span className="sr-hint-status">
              {lastPlayed
                ? `🔊 ${lastPlayed}`
                : de
                  ? 'Tippe auf die Wörter, um sie zu hören'
                  : 'Sesini duymak için kelimelere dokun'}
            </span>
          </div>

          <div className="sr-progress-track">
            <div
              className="sr-progress-fill"
              style={{ width: `${((step + 1) / stepMeta.length) * 100}%` }}
            />
          </div>

          <div className="sr-pills">
            {stepMeta.map((item, idx) => {
              const isActive = idx === step;
              const isDone = idx < step;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sr-pill ${isActive ? 'is-active' : isDone ? 'is-done' : ''}`}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => goStep(idx)}
                >
                  {isDone && <Check size={12} aria-hidden="true" />}
                  <span>{de ? item.de : item.tr}</span>
                </button>
              );
            })}
          </div>
        </nav>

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
                {tenvinStrip.map((tv, idx) => {
                  const isNow = idx === lesson.activeTenvinIndex;
                  return (
                    <div key={tv.glyph} className={`sf-vowel-card ${isNow ? 'is-now' : ''}`}>
                      <span className="sf-vowel-glyph font-quran" lang="ar">
                        {tv.glyph}
                      </span>
                      <span className="sf-vowel-name">
                        {de ? tv.de : tv.tr}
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
                      {formulaResultItem.word}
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
                  {de ? '2. Schritt · Hell ↔ Dumpf' : '2. Adım · İnce ↔ Kalın Ses Farkı'}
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

              {activeWord && (
                <div className="sfw-breakdown-box" dir="rtl">
                  <span className="sfw-breakdown-label">
                    {de ? 'Silben:' : 'Heceleme:'}
                  </span>
                  <div className="sfw-breakdown-parts">
                    {activeWord.syl.map((s, i) => (
                      <React.Fragment key={i}>
                        <span
                          className={`sfw-part-chip font-quran ${i === activeWord.syl.length - 1 ? 'smed-part-med' : ''}`}
                          lang="ar"
                        >
                          {s}
                        </span>
                        {i < activeWord.syl.length - 1 && (
                          <span className="sfw-part-op" aria-hidden="true">+</span>
                        )}
                      </React.Fragment>
                    ))}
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

                  <div className="sfw-word-grid" dir="rtl" role="list">
                    {rows[activeRow].map((item, c) => {
                      const key = `${activeRow}-${c}`;
                      const isDone = readKeys.has(key);
                      const isSpeaking = speakingKey === key;

                      return (
                        <button
                          key={`${item.id}-${c}`}
                          type="button"
                          role="listitem"
                          className={`sfw-word-card ${isDone ? 'is-done' : ''} ${isSpeaking ? 'is-speaking' : ''}`}
                          aria-label={item.word}
                          onClick={() => playCell(activeRow, c, item)}
                        >
                          <span className="sm-col-tag">{COLS[c]}</span>
                          {isDone && (
                            <span className="sm-check-tag" aria-hidden="true">
                              <Check size={14} />
                            </span>
                          )}
                          <span className="sfw-word-ar font-quran" lang="ar">
                            {item.word}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="sm-jump-list" role="group" aria-label={de ? 'Zeilenauswahl' : 'Satır seçimi'}>
                    {rows.map((rowArr, idx) => {
                      const doneAll = rowArr.every((_, cc) => readKeys.has(`${idx}-${cc}`));
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={`sm-jump-btn ${idx === activeRow ? 'is-active' : doneAll ? 'is-done' : ''}`}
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
                </>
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
                          <button
                            key={`${item.id}-${c}`}
                            type="button"
                            className={`sfw-table-cell font-quran ${isDone ? 'is-done' : ''} ${isSpeaking ? 'is-speaking' : ''}`}
                            aria-label={item.word}
                            onClick={() => playCell(r, c, item)}
                          >
                            <span lang="ar">{item.word}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        <div className="sr-footer-nav">
          <button
            type="button"
            className="sr-nav-btn sr-nav-prev"
            disabled={step === 0}
            onClick={() => goStep(step - 1)}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{de ? 'Zurück' : 'Önceki'}</span>
          </button>

          <div className="sr-dots" aria-hidden="true">
            {stepMeta.map((item, idx) => (
              <span
                key={item.id}
                className={`sr-dot ${idx === step ? 'is-active' : idx < step ? 'is-done' : ''}`}
              />
            ))}
          </div>

          {step < stepMeta.length - 1 ? (
            <button
              type="button"
              className="sr-nav-btn sr-nav-next"
              onClick={() => goStep(step + 1)}
            >
              <span>{de ? 'Weiter' : 'Devam Et'}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="sr-nav-btn sr-nav-next"
              onClick={() => {
                stopAutoPlay();
                sfx.playStar();
                if (lesson.nextRoute && onNavigate) onNavigate(lesson.nextRoute);
                else onGoHome?.();
              }}
            >
              {!lesson.nextRoute && <Check size={15} aria-hidden="true" />}
              <span>{de ? lesson.nextLabelDe : lesson.nextLabelTr}</span>
              {lesson.nextRoute && <ArrowRight size={15} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
