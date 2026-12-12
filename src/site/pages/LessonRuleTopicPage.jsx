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
import { SECTION1_EXTRA_LESSONS } from '../data/siteSection1ExtraData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-fetha-words.css';
import '../styles/site-lesson-med.css';
import '../styles/site-lesson-topic.css';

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

export default function LessonRuleTopicPage({
  topicKey = 'yuvarlak-te',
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
  const lesson = SECTION1_EXTRA_LESSONS[topicKey] || SECTION1_EXTRA_LESSONS['yuvarlak-te'];
  const colCount = lesson.cols || 6;
  const activeCols = COLS.slice(0, colCount);
  const isRuleOnly = Boolean(lesson.ruleOnly);
  const isPracticeOnly = Boolean(lesson.practiceOnly);
  const allItems = useMemo(() => (lesson.rows || []).flat(), [lesson]);
  const itemById = (id) => allItems.find((x) => x.id === id);

  const stepMeta = [
    { id: 'rule', tr: '1. Konu Kuralı', de: '1. Regel' },
    { id: 'practice', tr: `2. ${allItems.length} Örneği Oku`, de: `2. ${allItems.length} Beispiele` },
  ];

  const [step, setStep] = useState(isPracticeOnly ? 1 : 0);
  const [rows, setRows] = useState(() => (lesson.rows || []).map((r) => [...r]));
  const [viewMode, setViewMode] = useState(lesson.rows?.length <= 5 && colCount <= 3 ? 'all' : 'row');
  const [activeRow, setActiveRow] = useState(0);
  const [readKeys, setReadKeys] = useState(() => new Set());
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

  const playClip = (audioPath, label, presentation = 'quiet') => {
    if (!audioPath) return;
    stopAutoPlay();
    stopCurrentAudio();
    setLastPlayed(label);
    playAudioFile(audioPath, {
      label,
      speed,
      presentation,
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
    }, 750);
  };

  const handleTogglePlayRow = () => {
    if (autoPlaying) {
      stopAutoPlay();
      stopCurrentAudio();
      return;
    }
    setAutoPlaying(true);
    const currentRowWords = rows[activeRow] || [];
    let idx = 0;
    const stepNext = () => {
      if (idx >= currentRowWords.length) {
        stopAutoPlay();
        return;
      }
      playCell(activeRow, idx, currentRowWords[idx], { fromAuto: true });
      idx += 1;
      autoTimerRef.current = setTimeout(
        stepNext,
        Math.round((lesson.isPhrase ? 1850 : 1300) / Math.max(0.6, speed))
      );
    };
    stepNext();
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
    setLastPlayed(de ? 'Beispiele neu gemischt' : 'Örnekler yeniden karıştırıldı');
    sfx.playStar();
  };

  const handleResetOrder = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const fresh = (lesson.rows || []).map((r) => [...r]);
    setRows(fresh);
    setReadKeys(new Set());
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

  const showStepper = !isRuleOnly && !isPracticeOnly;
  const hasSpanItems = allItems.some((i) => i.span2);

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
            {lesson.narration && (
              <button
                type="button"
                className="sr-narrate-btn"
                onClick={() =>
                  playClip(
                    lesson.narration[lang] || lesson.narration.tr,
                    de ? `${lesson.headerDe} · Erklärung` : `${lesson.headerTr} · Konu Anlatımı`,
                    'activity'
                  )
                }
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

        {showStepper && (
          <nav className="sr-stepper" aria-label={de ? 'Lernschritte' : 'Öğrenme adımları'}>
            <div className="sr-stepper-top">
              <span className="sr-step-count">
                {de ? `Schritt ${step + 1} / ${stepMeta.length}` : `Adım ${step + 1} / ${stepMeta.length}`}
              </span>
              <span className="sr-hint-status">
                {lastPlayed
                  ? `🔊 ${lastPlayed}`
                  : de
                    ? 'Tippe auf die Beispiele, um sie zu hören'
                    : 'Sesini duymak için örneklere dokun'}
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
        )}

        <section key={step} className="sr-stage" aria-live="polite">
          {step === 0 && !isPracticeOnly && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow">
                  {de ? '1. Schritt · Regel' : '1. Adım · Konu Kuralı'}
                </span>
                <h2>{de ? lesson.ruleTitleDe : lesson.ruleTitleTr}</h2>
                <p>{de ? lesson.ruleLeadDe : lesson.ruleLeadTr}</p>
              </div>

              {lesson.rhythmTr && (
                <div className="smed-rhythm-pill">
                  {de ? lesson.rhythmDe : lesson.rhythmTr}
                </div>
              )}

              <div className={`stop-cards ${lesson.ruleCardsCols === 4 ? 'cols-4' : ''}`}>
                {(lesson.ruleCards || []).map((card, idx) => (
                  <div
                    key={idx}
                    className={`stop-card ${card.tone === 'green' ? 'is-green' : card.tone === 'red' ? 'is-red' : ''}`}
                  >
                    <div className="stop-card-top">
                      <span className="stop-card-tag">{de ? card.tagDe : card.tagTr}</span>
                      {card.audio && (
                        <button
                          type="button"
                          className="stop-card-audio"
                          aria-label={de ? 'Erklärung anhören' : 'Açıklamayı dinle'}
                          onClick={() =>
                            playClip(
                              card.audio[lang] || card.audio.tr,
                              de ? card.tagDe : card.tagTr,
                              'activity'
                            )
                          }
                        >
                          <Volume2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {card.glyph && (
                      <span className="stop-card-glyph font-quran" lang="ar">
                        {card.glyph}
                      </span>
                    )}

                    {card.letters && (
                      <div className="stop-letters-wrap" dir="rtl">
                        {card.letters.map((ch) => (
                          <span key={ch} className="stop-letter-chip font-quran" lang="ar">
                            {ch}
                          </span>
                        ))}
                      </div>
                    )}

                    {(card.descTr || card.descDe) && (
                      <p className="stop-card-desc">{de ? card.descDe : card.descTr}</p>
                    )}

                    {card.sampleIds && (
                      <div className="stop-mini-samples" dir="rtl">
                        {card.sampleIds.map((id) => {
                          const it = itemById(id);
                          if (!it) return null;
                          return (
                            <button
                              key={id}
                              type="button"
                              className="stop-mini-btn font-quran"
                              lang="ar"
                              onClick={() => playClip(it.audio, it.word)}
                            >
                              {it.word}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {card.staticSamples && (
                      <div className="stop-mini-samples" dir="rtl">
                        {card.staticSamples.map((w) => (
                          <span key={w} className="stop-mini-static font-quran" lang="ar">
                            {w}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {(step === 1 || isPracticeOnly) && !isRuleOnly && (
            <>
              {lesson.introBannerTr && (
                <div className="stop-intro-banner">
                  {de ? lesson.introBannerDe : lesson.introBannerTr}
                </div>
              )}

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

                {!hasSpanItems && (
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
                )}
              </div>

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

                  <div
                    className={lesson.isPhrase || colCount === 3 ? 'stop-phrase-grid' : 'sfw-word-grid'}
                    dir="rtl"
                    role="list"
                  >
                    {(rows[activeRow] || []).map((item, c) => {
                      const key = `${activeRow}-${c}`;
                      const isDone = readKeys.has(key);
                      const isSpeaking = speakingKey === key;

                      return (
                        <button
                          key={`${item.id}-${c}`}
                          type="button"
                          role="listitem"
                          className={`sfw-word-card ${item.span2 ? 'stop-span-2' : ''} ${isDone ? 'is-done' : ''} ${isSpeaking ? 'is-speaking' : ''}`}
                          aria-label={item.word}
                          onClick={() => playCell(activeRow, c, item)}
                        >
                          <span className="sm-col-tag">{COLS[c]}</span>
                          {isDone && (
                            <span className="sm-check-tag" aria-hidden="true">
                              <Check size={14} />
                            </span>
                          )}
                          <span
                            className={`sfw-word-ar font-quran ${lesson.isPhrase ? 'stop-phrase-card' : ''}`}
                            lang="ar"
                          >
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
                          <button
                            key={`${item.id}-${c}`}
                            type="button"
                            className={`sfw-table-cell font-quran ${item.span2 ? 'stop-span-2' : ''} ${isDone ? 'is-done' : ''} ${isSpeaking ? 'is-speaking' : ''}`}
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

        {(showStepper || isRuleOnly) && (
          <div className="sr-footer-nav">
            {showStepper ? (
              <button
                type="button"
                className="sr-nav-btn sr-nav-prev"
                disabled={step === 0}
                onClick={() => goStep(step - 1)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>{de ? 'Zurück' : 'Önceki'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="sr-nav-btn sr-nav-prev"
                onClick={onGoHome}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>{de ? 'Startseite' : 'Anasayfa'}</span>
              </button>
            )}

            {showStepper && (
              <div className="sr-dots" aria-hidden="true">
                {stepMeta.map((item, idx) => (
                  <span
                    key={item.id}
                    className={`sr-dot ${idx === step ? 'is-active' : idx < step ? 'is-done' : ''}`}
                  />
                ))}
              </div>
            )}

            {showStepper && step < stepMeta.length - 1 ? (
              <button
                type="button"
                className="sr-nav-btn sr-nav-next"
                onClick={() => goStep(step + 1)}
              >
                <span>{de ? 'Weiter' : 'Örneklere Geç'}</span>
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
                <span>
                  {lesson.nextRoute
                    ? de
                      ? lesson.nextLabelDe
                      : lesson.nextLabelTr
                    : de
                      ? 'Fertig'
                      : 'Dersi Bitir'}
                </span>
                {lesson.nextRoute && <ArrowRight size={15} aria-hidden="true" />}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
