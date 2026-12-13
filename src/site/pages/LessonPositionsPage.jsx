import { useLessonState } from '../utils/lessonState.js';
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Home,
  Magnet,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import {
  SITE_LETTER_POSITIONS,
  POSITION_LAB_WORDS,
  SPECIAL_PAGE17_ROWS,
} from '../data/siteLetterPositions.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-positions.css';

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

export default function LessonPositionsPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onGoHome,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const [activeTab, setActiveTab] = useLessonState('activeTab', 'studio'); // 'studio' | 'lab' | 'table'
  const [groupFilter, setGroupFilter] = useLessonState('groupFilter', 'all'); // 'all' | 'chameleon' | 'tail' | 'nonjoin'
  const [selectedId, setSelectedId] = useLessonState('selectedId', 18); // Başlangıçta en çok zorlanılan harf: ع
  const [labWordIdx, setLabWordIdx] = useLessonState('labWordIdx', 0);
  const [labJoined, setLabJoined] = useLessonState('labJoined', true);
  const [arSize, setArSize] = useState(() => loadTileSize());

  const filteredLetters = useMemo(() => {
    if (groupFilter === 'all') return SITE_LETTER_POSITIONS;
    return SITE_LETTER_POSITIONS.filter((l) => l.group === groupFilter);
  }, [groupFilter]);

  const currentLetter =
    filteredLetters.find((l) => l.id === selectedId) || filteredLetters[0] || SITE_LETTER_POSITIONS[0];
  const currentIdx = filteredLetters.findIndex((l) => l.id === currentLetter.id);

  const playLetterAudio = (letterObj) => {
    if (!letterObj?.audio) return;
    stopCurrentAudio();
    playAudioFile(letterObj.audio, {
      label: letterObj.isolated,
      speed,
      presentation: 'quiet',
    });
  };

  const playById = (letterId) => {
    const found = SITE_LETTER_POSITIONS.find((l) => l.id === letterId);
    if (found) playLetterAudio(found);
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

  const renderHighlightedExample = (parts, targetIdx, hlClass) => (
    <span className="sp-pos-example font-quran" lang="ar" dir="rtl">
      {parts.map((part, idx) => (
        <span key={idx} className={idx === targetIdx ? hlClass : undefined}>
          {part}
        </span>
      ))}
    </span>
  );

  const activeLabWord = POSITION_LAB_WORDS[labWordIdx] || POSITION_LAB_WORDS[0];

  return (
    <div className="sp-shell" style={{ '--sp-ar-size': `${arSize}px` }}>
      <div className="sp-container">
        {/* Top Lesson Bar */}
        <header className="sp-header">
          <div className="sp-head-left">
            <button
              type="button"
              className="sp-home-btn"
              onClick={onGoHome}
              aria-label={de ? 'Startseite' : 'Anasayfa'}
              title={de ? 'Startseite' : 'Anasayfa'}
            >
              <Home size={18} aria-hidden="true" />
            </button>
            <div className="sp-titles">
              <h1>
                {de ? 'Buchstabenformen im Wort' : 'Harflerin Kelime İçindeki Biçimleri'}
              </h1>
              <span>
                {de
                  ? '4. Lektion · Allein, Anfang, Mitte und Ende entdecken'
                  : '4. Ders · Yalnız, Başta, Ortada ve Sonda yazılışları keşfet'}
              </span>
            </div>
          </div>

          <div className="sp-head-right">
            <div className="sl-step-tabs" role="tablist" aria-label={de ? 'Ansichten' : 'Görünümler'}>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'studio'}
                className={`sl-step-tab ${activeTab === 'studio' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('studio')}
              >
                {de ? '1. Studio' : '1. Harf Stüdyosu'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'lab'}
                className={`sl-step-tab ${activeTab === 'lab' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('lab')}
              >
                {de ? '2. Im Wort' : '2. Kelimede Gör'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'table'}
                className={`sl-step-tab ${activeTab === 'table' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('table')}
              >
                {de ? '3. Tabelle' : '3. Tam Tablo'}
              </button>
            </div>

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

        {/* MODE 1: HARF STUDYOSU */}
        {activeTab === 'studio' && (
          <>
            <section className="sp-panel">
              <div className="sp-filter-head">
                <span className="sp-filter-label">
                  {de ? 'Gruppe wählen:' : 'Harf Grubu Seç:'}
                </span>
                <div className="sp-filter-pills" role="group" aria-label={de ? 'Gruppenfilter' : 'Grup filtresi'}>
                  {[
                    ['all', de ? 'Alle (28)' : 'Tümü (28)'],
                    ['chameleon', de ? '⭐ Stark wechselnd (5)' : '⭐ Çok Değişenler (5)'],
                    ['tail', de ? 'Kurzform (17)' : 'Kuyruğu Kısaltanlar'],
                    ['nonjoin', de ? 'Nicht nach links (6)' : 'Sola Birleşmeyenler (6)'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`sp-filter-pill ${groupFilter === key ? 'is-active' : ''}`}
                      aria-pressed={groupFilter === key}
                      onClick={() => setGroupFilter(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sp-picker-strip" dir="rtl" role="list">
                {filteredLetters.map((item) => {
                  const isSel = item.id === currentLetter.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="listitem"
                      className={`sp-pick-btn font-quran ${item.group === 'chameleon' ? 'is-chameleon' : ''} ${isSel ? 'is-selected' : ''}`}
                      aria-pressed={isSel}
                      aria-label={item.isolated}
                      onClick={() => {
                        setSelectedId(item.id);
                        playLetterAudio(item);
                      }}
                    >
                      <span lang="ar">{item.isolated}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="sp-panel">
              <div className="sp-studio-top">
                <div className="sp-studio-lead">
                  <button
                    type="button"
                    className="sp-sound-badge font-quran"
                    lang="ar"
                    dir="rtl"
                    aria-label={currentLetter.isolated}
                    onClick={() => playLetterAudio(currentLetter)}
                  >
                    {currentLetter.isolated}
                  </button>
                  <div className="sp-tip-copy">
                    <span className="sp-tip-eyebrow">
                      <Volume2 size={14} aria-hidden="true" />
                      <span>
                        {de
                          ? 'Zum Anhören auf den Buchstaben tippen'
                          : 'Sesi dinlemek için harfe dokun'}
                      </span>
                    </span>
                    <span className="sp-tip-text">
                      {de ? currentLetter.tipDe : currentLetter.tipTr}
                    </span>
                  </div>
                </div>

                <div className="sp-step-btns">
                  <button
                    type="button"
                    className="sp-nav-btn sp-nav-prev"
                    disabled={currentIdx <= 0}
                    onClick={() => {
                      if (currentIdx > 0) {
                        const prev = filteredLetters[currentIdx - 1];
                        setSelectedId(prev.id);
                        playLetterAudio(prev);
                      }
                    }}
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    <span>{de ? 'Vorheriger Buchstabe' : 'Önceki harf'}</span>
                  </button>
                  <button
                    type="button"
                    className="sp-nav-btn sp-nav-next"
                    disabled={currentIdx >= filteredLetters.length - 1}
                    onClick={() => {
                      if (currentIdx < filteredLetters.length - 1) {
                        const next = filteredLetters[currentIdx + 1];
                        setSelectedId(next.id);
                        playLetterAudio(next);
                      }
                    }}
                  >
                    <span>{de ? 'Nächster Buchstabe' : 'Sonraki harf'}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 4 Position Cards (RTL: Yalniz -> Basta -> Ortada -> Sonda) */}
              <div className="sp-pos-grid" dir="rtl">
                <button
                  type="button"
                  className="sp-pos-card"
                  onClick={() => playLetterAudio(currentLetter)}
                >
                  <span className="sp-pos-label">{de ? 'Allein' : 'Yalnız'}</span>
                  <span className="sp-pos-glyph font-quran" lang="ar">
                    {currentLetter.isolated}
                  </span>
                  <span className="sp-pos-base-chip">
                    {de ? 'Grundform' : 'Temel Şekil'}
                  </span>
                </button>

                <button
                  type="button"
                  className="sp-pos-card is-ini"
                  onClick={() => playLetterAudio(currentLetter)}
                >
                  <span className="sp-pos-label">{de ? 'Anfang' : 'Başta'}</span>
                  <span className="sp-pos-glyph font-quran" lang="ar">
                    {currentLetter.initial}
                  </span>
                  {renderHighlightedExample(currentLetter.ex.ini, 0, 'sp-hl-ini')}
                </button>

                <button
                  type="button"
                  className="sp-pos-card is-med"
                  onClick={() => playLetterAudio(currentLetter)}
                >
                  <span className="sp-pos-label">{de ? 'Mitte' : 'Ortada'}</span>
                  <span className="sp-pos-glyph font-quran" lang="ar">
                    {currentLetter.medial}
                  </span>
                  {renderHighlightedExample(currentLetter.ex.med, 1, 'sp-hl-med')}
                </button>

                <button
                  type="button"
                  className="sp-pos-card is-fin"
                  onClick={() => playLetterAudio(currentLetter)}
                >
                  <span className="sp-pos-label">{de ? 'Ende' : 'Sonda'}</span>
                  <span className="sp-pos-glyph font-quran" lang="ar">
                    {currentLetter.final}
                  </span>
                  {renderHighlightedExample(currentLetter.ex.fin, 1, 'sp-hl-fin')}
                </button>
              </div>
            </section>
          </>
        )}

        {/* MODE 2: KELIMEDE GOR (AYRIK <-> BIRLESIK LABORATUVAR) */}
        {activeTab === 'lab' && (
          <section className="sp-panel">
            <div className="sp-lab-head">
              <div>
                <h2>
                  {de ? 'Wort-Labor · Getrennt oder verbunden?' : 'Kelime Laboratuvarı · Ayrı mı Birleşik mi?'}
                </h2>
                <p>
                  {de
                    ? 'Beobachte mit Farbcodes, wie sich Buchstaben im Wort verbinden.'
                    : 'Harflerin kelimede nasıl birleştiğini renk kodlarıyla canlı izle.'}
                </p>
              </div>

              <div className="sp-word-pills" dir="rtl">
                {POSITION_LAB_WORDS.map((word, idx) => (
                  <button
                    key={word.id}
                    type="button"
                    className={`sp-word-pill font-quran ${idx === labWordIdx ? 'is-active' : ''}`}
                    lang="ar"
                    onClick={() => {
                      sfx.playStar();
                      setLabWordIdx(idx);
                    }}
                  >
                    {word.joined}
                  </button>
                ))}
              </div>
            </div>

            <div className="sp-lab-switch-wrap">
              <button
                type="button"
                className="sp-lab-switch-btn"
                onClick={() => {
                  sfx.playStar();
                  setLabJoined((v) => !v);
                }}
              >
                {labJoined ? (
                  <>
                    <Sparkles size={16} aria-hidden="true" />
                    <span>{de ? 'Buchstaben trennen' : 'Harfleri Ayır (Parçaları Gör)'}</span>
                  </>
                ) : (
                  <>
                    <Magnet size={16} aria-hidden="true" />
                    <span>{de ? 'Zum Wort verbinden' : 'Harfleri Birleştir (Kelimeyi Gör)'}</span>
                  </>
                )}
              </button>
            </div>

            <div className="sp-lab-stage">
              {labJoined ? (
                <>
                  <div className="sp-lab-joined-word font-quran" lang="ar" dir="rtl">
                    {activeLabWord.parts.map((part, i) => (
                      <span
                        key={i}
                        className={
                          part.pos === 'ini'
                            ? 'sp-hl-ini'
                            : part.pos === 'med'
                              ? 'sp-hl-med'
                              : 'sp-hl-fin'
                        }
                      >
                        {part.f}
                      </span>
                    ))}
                  </div>
                  <div className="sp-lab-legend">
                    <span className="sp-hl-ini">● {de ? 'Anfang' : 'Başta'}</span>
                    <span className="sp-hl-med">● {de ? 'Mitte' : 'Ortada'}</span>
                    <span className="sp-hl-fin">● {de ? 'Ende' : 'Sonda'}</span>
                  </div>
                </>
              ) : (
                <div className="sp-lab-parts" dir="rtl">
                  {activeLabWord.parts.map((part, i) => {
                    const cls =
                      part.pos === 'ini'
                        ? 'is-ini'
                        : part.pos === 'med'
                          ? 'is-med'
                          : 'is-fin';
                    const hl =
                      part.pos === 'ini'
                        ? 'sp-hl-ini'
                        : part.pos === 'med'
                          ? 'sp-hl-med'
                          : 'sp-hl-fin';
                    const lbl =
                      part.pos === 'ini'
                        ? de
                          ? 'Anfang'
                          : 'Başta'
                        : part.pos === 'med'
                          ? de
                            ? 'Mitte'
                            : 'Ortada'
                          : de
                            ? 'Ende'
                            : 'Sonda';

                    return (
                      <button
                        key={i}
                        type="button"
                        className={`sp-lab-part-card ${cls}`}
                        aria-label={part.c}
                        onClick={() => playById(part.letterId)}
                      >
                        <span className={`sp-pos-label ${hl}`}>{lbl}</span>
                        <span className={`sp-lab-part-char font-quran ${hl}`} lang="ar">
                          {part.c}
                        </span>
                        <span className={`sp-lab-part-form font-quran ${hl}`} lang="ar">
                          {part.f}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* MODE 3: TAM REFERANS TABLOSU */}
        {activeTab === 'table' && (
          <section className="sp-panel sp-panel-scroll">
            <span className="sp-filter-label">
              {de
                ? 'Tippe auf eine Zeile, um den Buchstaben im Studio zu öffnen.'
                : 'Herhangi bir satıra dokunarak o harfi Stüdyo görünümünde açabilirsin.'}
            </span>

            <div className="sp-table-head" dir="rtl">
              <span>{de ? 'Allein' : 'Yalnız'}</span>
              <span className="sp-hl-ini">{de ? 'Anfang' : 'Başta'}</span>
              <span className="sp-hl-med">{de ? 'Mitte' : 'Ortada'}</span>
              <span className="sp-hl-fin">{de ? 'Ende' : 'Sonda'}</span>
            </div>

            <div className="sp-table-list">
              {SITE_LETTER_POSITIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="sp-table-row font-quran"
                  dir="rtl"
                  aria-label={item.isolated}
                  onClick={() => {
                    setSelectedId(item.id);
                    setGroupFilter('all');
                    setActiveTab('studio');
                    playLetterAudio(item);
                  }}
                >
                  <span lang="ar">{item.isolated}</span>
                  <span lang="ar" className="sp-hl-ini">{item.initial}</span>
                  <span lang="ar" className="sp-hl-med">{item.medial}</span>
                  <span lang="ar" className="sp-hl-fin">{item.final}</span>
                </button>
              ))}

              <p className="sp-special-title">
                {de ? 'Besondere Schreibweisen (ء & ة)' : 'Özel Yazılışlar (ء ve ة)'}
              </p>
              {SPECIAL_PAGE17_ROWS.map((row) => (
                <div key={row.id} className="sp-table-row is-special font-quran" dir="rtl">
                  <span lang="ar">{row.isolated}</span>
                  <span lang="ar" className="sp-hl-ini">{row.initial}</span>
                  <span lang="ar" className="sp-hl-med">{row.medial}</span>
                  <span lang="ar" className="sp-hl-fin">{row.final}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
