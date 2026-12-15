import LessonContentNavigation from '../components/LessonContentNavigation.jsx';
import ReadingCell from '../components/ReadingCell.jsx';
import FocusNavigation, { useFocusSteps, useRowSelection } from '../components/FocusNavigation.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Grid2x2, RotateCcw, Rows3, Shuffle, Square, Volume2 } from 'lucide-react';
import { shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import {
  CEZIM_NARRATION,
  CEZIM_THICK_COMPARE_IDS,
  CEZIM_THIN_COMPARE_IDS,
  CEZIM_TRIO_ROWS,
} from '../data/siteCezimData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-fetha-words.css';
import '../styles/site-lesson-med.css';
import '../styles/site-lesson-cezim.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';
const COLS = ['A', 'B', 'C', 'D'];

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return SIZE_DEFAULT;
}

export default function LessonCezimPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const allValidItems = useMemo(
    () => CEZIM_TRIO_ROWS.flat().filter((item) => !item.placeholder),
    []
  );
  const itemById = (id) => allValidItems.find((x) => x.id === id);

  const [rows, setRows] = useState(() => CEZIM_TRIO_ROWS.map((r) => [...r]));
  const [viewMode, setViewMode] = useState('row'); // 'row' | 'all'
  const { step, activeRow, flow } = useFocusSteps({ steps: 2, rows: rows.length, viewMode });
  const [readKeys, setReadKeys] = useState(() => new Set());
  const [activeTrio, setActiveTrio] = useRowSelection(rows, activeRow, viewMode);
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
    const text = item.trio.join(' · ');

    playAudioFile(item.audio, {
      label: text,
      speed,
      presentation: 'quiet',
    });
  };

  const playCell = (r, c, item, { fromAuto = false } = {}) => {
    if (!item || item.placeholder) return;
    if (!fromAuto) stopAutoPlay();
    stopCurrentAudio();

    const key = `${r}-${c}`;
    setReadKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    setActiveTrio(item);
    setSpeakingKey(key);
    const label = item.trio.join(' ');

    if (item.audio) {
      playAudioFile(item.audio, {
        label,
        speed,
        presentation: 'quiet',
      });
    }

    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    speakTimerRef.current = setTimeout(() => {
      setSpeakingKey((curr) => (curr === key ? null : curr));
    }, 950);
  };

  const handleTogglePlayRow = () => {
    if (autoPlaying) {
      stopAutoPlay();
      stopCurrentAudio();
      return;
    }
    setAutoPlaying(true);
    const currentRowItems = rows[activeRow]
      .map((item, colIdx) => ({ item, colIdx }))
      .filter((x) => !x.item.placeholder);
    let idx = 0;
    const stepNext = () => {
      if (idx >= currentRowItems.length) {
        stopAutoPlay();
        return;
      }
      const { item, colIdx } = currentRowItems[idx];
      playCell(activeRow, colIdx, item, { fromAuto: true });
      idx += 1;
      autoTimerRef.current = setTimeout(stepNext, Math.round(2150 / Math.max(0.6, speed)));
    };
    stepNext();
  };

  const playNarration = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const audioPath = CEZIM_NARRATION[lang] || CEZIM_NARRATION.tr;
    const label = de ? 'Dschezm-Zeichen · Erklärung' : 'Cezim (Tutar) · Konu Anlatımı';

    playAudioFile(audioPath, {
      label,
      speed,
      presentation: 'activity',
    });
  };

  const handleShuffle = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const shuffled = shuffle([...allValidItems]);
    const withPlaceholder = [{ id: 'c28-empty', placeholder: true }, ...shuffled];
    const nextRows = Array.from({ length: 7 }, (_, r) =>
      withPlaceholder.slice(r * 4, r * 4 + 4)
    );
    setRows(nextRows);
    setReadKeys(new Set());
    setActiveTrio(null);

    sfx.playStar();
  };

  const handleResetOrder = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const fresh = CEZIM_TRIO_ROWS.map((r) => [...r]);
    setRows(fresh);
    setReadKeys(new Set());
    setActiveTrio(null);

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

  const firstSample = itemById('c28-01');
  const thinSamples = CEZIM_THIN_COMPARE_IDS.map(itemById).filter(Boolean);
  const thickSamples = CEZIM_THICK_COMPARE_IDS.map(itemById).filter(Boolean);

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
              <h1>{de ? 'Das Dschezm-Zeichen' : 'Cezim (Tutar)'}</h1>
              <span>
                {de
                  ? 'Kleiner Kreis über dem Buchstaben ( ْ ) · 3 Schritte'
                  : 'Harflerin üzerine konan yuvarlak işaret ( ْ ) · 3 Adım'}
              </span>
            </div>
          </div>

          <div className="sf-head-right">
            <button
              type="button"
              className="sr-narrate-btn"
              onClick={playNarration}
            >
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

        {/* Main Scrollable Stage */}
        <LessonContentNavigation flow={flow} stop={stopAutoPlay} />
        <section key={step} className="sr-stage" aria-live="polite">
          {step === 0 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow">
                  {de ? '1. Schritt · Dschezm-Regel' : '1. Adım · Cezim (Tutar) Kuralı'}
                </span>
                <h2>
                  {de
                    ? 'Verbindet den Buchstaben mit dem vorherigen'
                    : 'Üzerinde bulunduğu harfi önceki harfe bağlar'}
                </h2>
                <p>
                  {de
                    ? 'Bei diesem Zeichen handelt es sich um einen kleinen Kreis über dem Buchstaben ( ْ ). Es verbindet den Buchstaben mit dem vorausgegangenen und sorgt dafür, dass er nur einmal gelesen wird.'
                    : 'Harflerin üzerine konan yuvarlak bir işarettir ( ْ ). Üzerinde bulunduğu harfle önceki harfi birbirine bağlayarak bir defa okunmasını sağlar.'}
                </p>
              </div>

              <div className="scez-hero">
                <div className="scez-sign-card">
                  <span className="scez-sign-glyph font-quran" lang="ar">ـْ</span>
                  <span className="scez-sign-lbl">
                    {de ? 'Dschezm-Zeichen' : 'Cezim İşareti'}
                  </span>
                </div>

                <div className="smed-formula" dir="rtl">
                  <div className="smed-fbox">
                    <span className="smed-fbox-lbl">
                      {de ? 'Mit Vokal' : 'Önceki Harekeli'}
                    </span>
                    <span className="smed-fbox-ar font-quran" lang="ar">اَ</span>
                  </div>

                  <span className="sr-eq-op" aria-hidden="true">+</span>

                  <div className="smed-fbox is-med">
                    <span className="smed-fbox-lbl">
                      {de ? 'Mit Dschezm' : 'Cezimli Harf'}
                    </span>
                    <span className="smed-fbox-ar font-quran" lang="ar">بْ</span>
                  </div>

                  <span className="sr-eq-op" aria-hidden="true">=</span>

                  {firstSample && (
                    <button
                      type="button"
                      className="smed-fresult"
                      onClick={() => playSample(firstSample)}
                    >
                      <span className="smed-fresult-lbl">
                        {de ? 'Verbunden lesen' : 'Bağlanır ve Tutulur'}
                      </span>
                      <span className="smed-fresult-ar font-quran" lang="ar">اَبْ</span>
                    </button>
                  )}
                </div>
              </div>

              {firstSample && (
                <div className="scez-trio-demo" dir="rtl">
                  {[
                    { idx: 0, tr: 'Üstün + Cezim', de: 'Fetha + Dschezm' },
                    { idx: 1, tr: 'Esre + Cezim', de: 'Kesra + Dschezm' },
                    { idx: 2, tr: 'Ötre + Cezim', de: 'Damme + Dschezm' },
                  ].map((v) => (
                    <button
                      key={v.idx}
                      type="button"
                      className="scez-trio-btn"
                      onClick={() => playSample(firstSample)}
                    >
                      <span className="scez-trio-tag">{de ? v.de : v.tr}</span>
                      <span className="scez-trio-ar font-quran" lang="ar">
                        {firstSample.trio[v.idx]}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="smed-rhythm-pill">
                {de
                  ? 'Tipp: Ein Buchstabe mit Dschezm hat keinen eigenen Vokal – er stützt sich auf den Vokal des vorherigen Buchstabens.'
                  : 'İpucu: Cezimli harfin kendi harekesi yoktur; sesi bir önceki harekeli harfe yaslanarak tek nefeste biter.'}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow is-red">
                  {de ? '2. Schritt · Hell ↔ Dunkel' : '2. Adım · İnce ↔ Kalın Ses Farkı'}
                </span>
                <h2>
                  {de
                    ? 'Achte beim Halten auf die Klangfarbe'
                    : 'Cezimli harfi tutarken ses rengine dikkat et'}
                </h2>
                <p>
                  {de
                    ? 'Helle Buchstaben schließen leicht und klar, dunkle Buchstaben klingen voll. Tippe auf jede Zeile, um das Trio zu hören.'
                    : 'İnce harfler hafif ve ince kapanırken, kalın harfler dolgun bir sesle tutulur. Her satıra dokunup üçlü okunuşu dinle.'}
                </p>
              </div>

              <div className="smed-compare-grid">
                <div className="smed-group-box">
                  <span className="smed-group-title">
                    {de ? 'Helle Buchstaben mit Dschezm' : 'İnce Harflerle Cezim'}
                  </span>
                  <div className="scez-compare-list" dir="rtl">
                    {thinSamples.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        className="scez-compare-btn font-quran"
                        lang="ar"
                        onClick={() => playSample(it)}
                      >
                        <span>{it.trio[0]}</span>
                        <span>{it.trio[1]}</span>
                        <span>{it.trio[2]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="smed-group-box is-thick">
                  <span className="smed-group-title">
                    {de ? 'Dunkle Buchstaben mit Dschezm' : 'Kalın Harflerle Cezim'}
                  </span>
                  <div className="scez-compare-list" dir="rtl">
                    {thickSamples.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        className="scez-compare-btn font-quran"
                        lang="ar"
                        onClick={() => playSample(it)}
                      >
                        <span>{it.trio[0]}</span>
                        <span>{it.trio[1]}</span>
                        <span>{it.trio[2]}</span>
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
                    <span>{de ? 'Zeile für Zeile (4)' : 'Satır Satır (4 Üçlü)'}</span>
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
                    <span>{de ? 'Tabelle (7×4)' : 'Tam Tablo (7×4)'}</span>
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

              {/* Trio Breakdown Strip */}
              {activeTrio && !activeTrio.placeholder && (
                <div className="sfw-breakdown-box" dir="rtl">
                  <span className="sfw-breakdown-label">
                    {de ? 'Drei Vokale:' : 'Üçlü Çözümleme:'}
                  </span>
                  <div className="sfw-breakdown-parts">
                    <span className="sfw-part-chip font-quran" lang="ar">{activeTrio.trio[0]}</span>
                    <span className="scez-bd-tag">{de ? 'Fetha' : 'Üstün'}</span>
                    <span className="sfw-part-chip font-quran" lang="ar">{activeTrio.trio[1]}</span>
                    <span className="scez-bd-tag">{de ? 'Kesra' : 'Esre'}</span>
                    <span className="sfw-part-chip font-quran" lang="ar">{activeTrio.trio[2]}</span>
                    <span className="scez-bd-tag">{de ? 'Damme' : 'Ötre'}</span>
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
                        {readKeys.size} / {allValidItems.length} {de ? 'gelesen' : 'okundu'}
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

                  <div className="scez-trio-grid" dir="rtl">
                    {rows[activeRow].map((item, c) => {
                      if (item.placeholder) return null;
                      const key = `${activeRow}-${c}`;
                      const isDone = readKeys.has(key);
                      const isSpeaking = speakingKey === key;

                      return (
                        <ReadingCell
                          key={`${item.id}-${c}`}
                          className="scez-trio-card"
                          column={COLS[c]}
                          done={isDone}
                          speaking={isSpeaking}
                          aria-label={item.trio.join(' ')}
                          onClick={() => playCell(activeRow, c, item)}
                        >
                          <span className="scez-trio-text font-quran" lang="ar">
                            {item.trio.join(' ')}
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
                    style={{ gridTemplateColumns: '30px repeat(4, minmax(0, 1fr))' }}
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
                      style={{ gridTemplateColumns: '30px repeat(4, minmax(0, 1fr))' }}
                      dir="rtl"
                    >
                      <span className="sm-row-num">{r + 1}</span>
                      {rowArr.map((item, c) => {
                        if (item.placeholder) {
                          return (
                            <div key={`${item.id}-${c}`} className="scez-table-placeholder" aria-hidden="true">
                              ***
                            </div>
                          );
                        }
                        const key = `${r}-${c}`;
                        const isDone = readKeys.has(key);
                        const isSpeaking = speakingKey === key;
                        return (
                          <ReadingCell
                            key={`${item.id}-${c}`}
                            className="sfw-table-cell scez-table-trio font-quran"
                            done={isDone}
                            speaking={isSpeaking}
                            aria-label={item.trio.join(' ')}
                            onClick={() => playCell(r, c, item)}
                          >
                            <span lang="ar">{item.trio.join(' ')}</span>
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
    <FocusNavigation stop={stopAutoPlay} />
  </>);
}
