import LessonContentNavigation from '../components/LessonContentNavigation.jsx';
import ReadingCell from '../components/ReadingCell.jsx';
import FocusNavigation, { useFocusSteps, useRowSelection } from '../components/FocusNavigation.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Grid2x2, RotateCcw, Rows3, Shuffle, Square, Volume2 } from 'lucide-react';
import { shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import {
  SEDDE_CEZIM_PAIRS,
  SEDDE_EXAMPLE_AUDIO,
  SEDDE_NARRATION,
  SEDDE_TRIO_ROWS,
} from '../data/siteSeddeData.js';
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

export default function LessonSeddePage({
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
    () => SEDDE_TRIO_ROWS.flat().filter((item) => !item.placeholder),
    []
  );
  const firstSample = allValidItems[0];

  const [rows, setRows] = useState(() => SEDDE_TRIO_ROWS.map((r) => [...r]));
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

  const playClip = (audio, label) => {
    if (!audio) return;
    stopAutoPlay();
    stopCurrentAudio();

    playAudioFile(audio, {
      label,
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
      autoTimerRef.current = setTimeout(stepNext, Math.round(2250 / Math.max(0.6, speed)));
    };
    stepNext();
  };

  const playNarration = () => {
    stopAutoPlay();
    stopCurrentAudio();
    const audioPath = SEDDE_NARRATION[lang] || SEDDE_NARRATION.tr;
    const label = de ? 'Das Schedde · Erklärung' : 'Şedde · Konu Anlatımı';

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
    const withPlaceholder = [{ id: 's30-empty', placeholder: true }, ...shuffled];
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
    const fresh = SEDDE_TRIO_ROWS.map((r) => [...r]);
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
              <h1>{de ? 'Das Schedde (Verdoppelung)' : 'Şedde (Çift Okuma)'}</h1>
              <span>
                {de
                  ? 'Verdoppelungszeichen über dem Buchstaben ( ّ ) · 3 Schritte'
                  : 'Üzerinde bulunduğu harfi iki defa okutur ( ّ ) · 3 Adım'}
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
                  {de ? '1. Schritt · Verdoppelungsregel' : '1. Adım · Şedde (Çift Okuma) Kuralı'}
                </span>
                <h2>
                  {de
                    ? 'Erst wie ein Dschezm verbinden, dann mit Vokal lesen'
                    : 'Bir harfi önce cezim gibi bağlar, sonra harekesiyle tekrar okutur'}
                </h2>
                <p>
                  {de
                    ? 'Durch das Schedde ( ّ ) wird ein Buchstabe doppelt gelesen. Beim ersten Mal verbindet es ihn wie ein Dschezm-Zeichen mit dem vorherigen; beim zweiten Mal wird er mit seinem Vokal gelesen.'
                    : 'Şedde ( ّ ), aynı harfi iki kere yazmamak için harfin üzerine konur. Birinci okunuşta önceki harfe cezim gibi bağlanır; ikinci okunuşta kendi harekesiyle okunur.'}
                </p>
              </div>

              <div className="scez-hero">
                <div className="ssed-sign-card">
                  <span className="ssed-sign-glyph font-quran" lang="ar">ـّ</span>
                  <span className="ssed-sign-lbl">
                    {de ? 'Schedde-Zeichen' : 'Şedde İşareti'}
                  </span>
                </div>

                <div className="smed-formula" dir="rtl">
                  <div className="smed-fbox ssed-fbox-beat1">
                    <span className="smed-fbox-lbl">
                      {de ? '1. Mal (wie Dschezm)' : '1. Okunuş (Cezim gibi)'}
                    </span>
                    <span className="smed-fbox-ar font-quran" lang="ar">جَلْ</span>
                  </div>

                  <span className="sr-eq-op" aria-hidden="true">+</span>

                  <div className="smed-fbox is-med">
                    <span className="smed-fbox-lbl">
                      {de ? '2. Mal (mit Vokal)' : '2. Okunuş (Harekeli)'}
                    </span>
                    <span className="smed-fbox-ar font-quran" lang="ar">لَ</span>
                  </div>

                  <span className="sr-eq-op" aria-hidden="true">=</span>

                  <button
                    type="button"
                    className="smed-fresult"
                    onClick={() => playClip(SEDDE_EXAMPLE_AUDIO, 'جَلَّ')}
                  >
                    <span className="smed-fresult-lbl">
                      {de ? 'Doppelt gelesen' : 'Tek Harfte 2 Vuruş'}
                    </span>
                    <span className="smed-fresult-ar font-quran" lang="ar">جَلَّ</span>
                  </button>
                </div>
              </div>

              {firstSample && (
                <div className="scez-trio-demo" dir="rtl">
                  {[
                    { idx: 0, tr: 'Üstün + Şedde', de: 'Fetha + Schedde' },
                    { idx: 1, tr: 'Esre + Şedde', de: 'Kesra + Schedde' },
                    { idx: 2, tr: 'Ötre + Şedde', de: 'Damme + Schedde' },
                  ].map((v) => (
                    <button
                      key={v.idx}
                      type="button"
                      className="scez-trio-btn"
                      onClick={() => playClip(firstSample.audio, firstSample.trio.join(' · '))}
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
                  ? 'Beispiel: Statt جَلْلَ zweimal zu schreiben, setzt man ein Schedde auf den Buchstaben: جَلَّ'
                  : 'Örnek: جَلْلَ şeklinde iki kez yazmak yerine harfin üzerine şedde konur ve جَلَّ olarak okunur.'}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="sr-stage-head">
                <span className="sr-eyebrow is-red">
                  {de ? '2. Schritt · Dschezm ↔ Schedde' : '2. Adım · Cezim ↔ Şedde Farkı'}
                </span>
                <h2>
                  {de
                    ? 'Dschezm hält einmal an – Schedde hält an und liest erneut'
                    : 'Cezim 1 kez tutar, Şedde tutup tekrar okutur'}
                </h2>
                <p>
                  {de
                    ? 'Tippe abwechselnd auf beide Seiten und höre den Unterschied direkt im Vergleich.'
                    : 'Her iki taraftaki üçlülere sırayla dokun ve aradaki farkı kulakla duy.'}
                </p>
              </div>

              <div className="ssed-compare-rows">
                {SEDDE_CEZIM_PAIRS.map((pair) => (
                  <div key={pair.id} className="ssed-cmp-pair">
                    <button
                      type="button"
                      className="ssed-cmp-btn is-cezim"
                      onClick={() => playClip(pair.cezimAudio, pair.cezimTrio.join(' · '))}
                    >
                      <span className="ssed-cmp-tag">
                        {de ? 'Dschezm · 1× Halten' : 'Cezim · 1 Kez Tutar'}
                      </span>
                      <span className="ssed-cmp-ar font-quran" lang="ar">
                        {pair.cezimTrio.join(' ')}
                      </span>
                    </button>

                    <span className="ssed-vs-pill" aria-hidden="true">↔</span>

                    <button
                      type="button"
                      className="ssed-cmp-btn is-sedde"
                      onClick={() => playClip(pair.seddeAudio, pair.seddeTrio.join(' · '))}
                    >
                      <span className="ssed-cmp-tag">
                        {de ? 'Schedde · 2× Lesen' : 'Şedde · 2 Kez Okutur'}
                      </span>
                      <span className="ssed-cmp-ar font-quran" lang="ar">
                        {pair.seddeTrio.join(' ')}
                      </span>
                    </button>
                  </div>
                ))}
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
