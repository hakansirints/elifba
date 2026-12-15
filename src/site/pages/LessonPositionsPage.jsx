import LessonContentNavigation from '../components/LessonContentNavigation.jsx';
import LessonLayout, { LessonHeading } from '../components/LessonLayout.jsx';
import FocusNavigation from '../components/FocusNavigation.jsx';
import PositionReferenceTable from '../components/PositionReferenceTable.jsx';
import { useLessonState } from '../utils/lessonState.js';
import React, { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import {
  SITE_LETTER_POSITIONS,
  POSITION_LAB_WORDS,
} from '../data/siteLetterPositions.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-positions.css';

const PositionWordLab = lazy(() => import('../components/PositionWordLab.jsx'));
const PositionWordBuilder = lazy(() => import('../components/PositionWordBuilder.jsx'));

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';
const views = [
  { id: 'studio', tr: 'Harf Stüdyosu', de: 'Studio' },
  { id: 'lab', tr: 'Kelimede Gör', de: 'Im Wort' },
  { id: 'builder', tr: 'Kelime Oluştur', de: 'Wort bilden' },
  { id: 'table', tr: 'Tam Tablo', de: 'Tabelle' },
];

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
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const containerRef = useRef(null);
  const [activeTab, setActiveTab] = useLessonState('activeTab', 'studio');
  const [groupFilter, setGroupFilter] = useLessonState('groupFilter', 'all'); // 'all' | 'chameleon' | 'tail' | 'nonjoin'
  const [selectedId, setSelectedId] = useLessonState('selectedId', SITE_LETTER_POSITIONS[0].id);
  const [labWordIdx, setLabWordIdx] = useLessonState('labWordIdx', 0);
  const [legacyLabJoined] = useLessonState('labJoined', true);
  const [labMask, setLabMask] = useLessonState('labMask', null);
  const [arSize, setArSize] = useState(() => loadTileSize());
  const stepIndex = views.findIndex((view) => view.id === activeTab);

  function chooseTab(next) {
    if (next === activeTab) return;
    stopCurrentAudio();
    const card = containerRef.current?.querySelector(':scope > .lesson-content-card');
    if (card) card.scrollTop = 0;
    if (window.scrollY) window.scrollTo(0, 0);
    setActiveTab(next);
  }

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
          {part.replaceAll('ـ', '')}
        </span>
      ))}
    </span>
  );

  const activeLabWord = POSITION_LAB_WORDS[labWordIdx] || POSITION_LAB_WORDS[0];
  const allLabLetters = (1 << activeLabWord.parts.length) - 1;
  const selectLabWord = (index) => {
    if (index === labWordIdx) return;
    setLabWordIdx(index);
    setLabMask((1 << POSITION_LAB_WORDS[index].parts.length) - 1);
  };

  const letterFlow = activeTab === 'studio' ? {
    index: currentIdx,
    unit: 'letter',
    total: filteredLetters.length,
    move(index) {
      const letter = filteredLetters[index];
      setSelectedId(letter.id);
      playLetterAudio(letter);
    },
  } : activeTab === 'lab' ? {
    index: labWordIdx,
    unit: 'word',
    total: POSITION_LAB_WORDS.length,
    move: selectLabWord,
  } : undefined;

  return (<>
    <div className="sp-shell" style={{ '--sp-ar-size': `${arSize}px` }}>
      <div className="sp-container" ref={containerRef}>
        <LessonLayout
          sectionId={1}
          lang={lang}
          title={de ? 'Buchstabenformen im Wort' : 'Harflerin Kelime İçindeki Biçimleri'}
          description={de ? 'Allein, Anfang, Mitte und Ende entdecken' : 'Yalnız, Başta, Ortada ve Sonda yazılışları keşfet'}
          actionsBelow
          settings={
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
          }
          actions={
            <div className="sl-step-tabs sp-step-tabs" role="tablist" aria-label={de ? 'Ansichten' : 'Görünümler'}>
              {views.map((view, index) => (
                <button
                  type="button"
                  role="tab"
                  key={view.id}
                  aria-selected={activeTab === view.id}
                  className={`sl-step-tab ${activeTab === view.id ? 'is-active' : ''}`}
                  onClick={() => chooseTab(view.id)}
                >
                  {index + 1}. {de ? view.de : view.tr}
                </button>
              ))}
            </div>
          }
        >
          {/* MODE 1: HARF STUDYOSU */}
          {activeTab === 'studio' && (
            <section className="sp-studio">
              <div className="sp-filter-head">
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
                <LessonContentNavigation flow={letterFlow} />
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
          )}

          {/* MODE 2: KELIMEDE GOR (AYRIK <-> BIRLESIK LABORATUVAR) */}
          {activeTab === 'lab' && (
            <section className="sp-panel sp-lab-panel">
              <Suspense fallback={<p role="status">{de ? 'Wortlabor wird geladen …' : 'Kelime Laboratuvarı yükleniyor…'}</p>}>
                <PositionWordLab
                  key={activeLabWord.id}
                  word={activeLabWord}
                  mask={labMask ?? (legacyLabJoined ? allLabLetters : 0)}
                  onChange={setLabMask}
                  lang={lang}
                  effects={effects}
                >
                  <div className="sp-lab-head">
                    <LessonContentNavigation flow={letterFlow} />
                    <div className="sp-word-pills" dir="rtl">
                      {POSITION_LAB_WORDS.map((word, idx) => (
                        <button
                          key={word.id}
                          type="button"
                          className={`sp-word-pill font-quran ${word.id === activeLabWord.id ? 'is-active' : ''}`}
                          lang="ar"
                          aria-pressed={word.id === activeLabWord.id}
                          onClick={() => {
                            sfx.playStar();
                            selectLabWord(idx);
                          }}
                        >
                          {word.joined}
                        </button>
                      ))}
                    </div>
                  </div>
                </PositionWordLab>
              </Suspense>
            </section>
          )}

          {activeTab === 'builder' && (
            <section className="sp-panel sp-builder-panel" aria-label={de ? 'Wort bilden' : 'Kelime Oluştur'}>
              <div className="lesson-content-heading">
                <LessonHeading
                  as="h2"
                  title={de ? 'Wort bilden' : 'Kelime Oluştur'}
                  description={de
                    ? 'Tippe einen Buchstaben an oder ziehe ihn nach unten. Die Buchstaben stehen von rechts nach links.'
                    : 'Bir harfe dokun veya aşağı sürükle. Harfler sağdan sola sıralanır.'}
                />
              </div>
              <Suspense fallback={<p role="status">{de ? 'Wortwerkstatt wird geladen …' : 'Kelime Oluştur yükleniyor…'}</p>}>
                <PositionWordBuilder lang={lang} effects={effects} />
              </Suspense>
            </section>
          )}

          {/* MODE 4: TAM REFERANS TABLOSU */}
          {activeTab === 'table' && (
            <PositionReferenceTable
              lang={lang}
              onOpenStudio={(item) => {
                setSelectedId(item.id);
                setGroupFilter('all');
                chooseTab('studio');
                playLetterAudio(item);
              }}
            />
          )}
        </LessonLayout>
      </div>
    </div>
    <FocusNavigation steps={{
      index: stepIndex,
      labels: views.map((view) => de ? view.de : view.tr),
      move: (index) => chooseTab(views[index].id),
    }} />
  </>);
}
