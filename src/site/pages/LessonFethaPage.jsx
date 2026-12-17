import FethaRulesOverview from '../components/FethaRulesOverview.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import LessonContentNavigation from '../components/LessonContentNavigation.jsx';
import FocusNavigation, { useFocusSteps } from '../components/FocusNavigation.jsx';
import React, { useState } from 'react';
import { Check, Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { VOWEL_LESSONS } from '../data/siteVowelsData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';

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

export default function LessonFethaPage({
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
  const letterById = (id) => lesson.letters.find((l) => l.id === id);

  const { step, flow } = useFocusSteps({ steps: 2 });
  const [filterKind, setFilterKind] = useState('all'); // 'all' | 'thick' | 'ra' | 'thin'
  const [readIds, setReadIds] = useState(() => new Set());
  const [arSize, setArSize] = useState(() => loadTileSize());

  const sampleThin = letterById(2); // ب
  const sampleThick = letterById(7); // خ
  const sampleRa = letterById(10); // ر

  const playItem = (item, markRead = false) => {
    if (!item?.audio) return;
    stopCurrentAudio();

    if (markRead) {
      setReadIds((prev) => {
        if (prev.has(item.id)) return prev;
        const next = new Set(prev);
        next.add(item.id);
        return next;
      });
    }
    playAudioFile(item.audio, {
      label: item.char,
      speed,
      presentation: 'quiet',
    });
  };

  const playNarration = () => {
    stopCurrentAudio();
    const audioPath = lesson.narration[lang] || lesson.narration.tr;
    const label = de ? `${lesson.headerDe} · Erklärung` : `${lesson.headerTr} · Konu Anlatımı`;

    playAudioFile(audioPath, {
      label,
      speed,
      presentation: 'activity',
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

  const narration = (
    <button
      type="button"
      className="sr-narrate-btn"
      onClick={playNarration}
    >
      <Volume2 size={15} aria-hidden="true" />
      <span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
    </button>
  );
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

  if (vowelKey === 'ustun') {
    return (<>
      <div className="sf-shell" style={{ "--sr-ar-size": arSize + "px" }}>
        <div className="sf-container">
          <LessonLayout sectionId={1} lang={lang}
            title={de ? 'Fetha & Buchstaben' : 'Üstün (Fetha) ve Harfler'}
            description={de ? lesson.subDe : lesson.subTr} settings={settings} actions={narration}>
            <FethaRulesOverview de={de} lesson={lesson} playLetter={playItem} />
          </LessonLayout>
        </div>
      </div>
      <FocusNavigation />
    </>);
  }

  const vowelCards = [
    { glyph: 'بَ', tr: '1. Üstün', de: '1. Fetha' },
    { glyph: 'بِ', tr: '2. Esre', de: '2. Kesra' },
    { glyph: 'بُ', tr: '3. Ötre', de: '3. Damme' },
  ];

  return (<>
    <div className="sf-shell" style={{ '--sf-ar-size': `${arSize}px` }}>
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
            {narration}
            {settings}
          </div>
        </header>

        {/* Main Scrollable Stage */}
        <LessonContentNavigation flow={flow} forwardLabel={step === 0 ? (de ? 'Üben' : 'Alıştırma') : undefined} />
        <section key={step} className="sr-stage lesson-compact" aria-live="polite">
          {step === 0 && (
            <div className="lesson-compare">
              <div className="lesson-column">
                <div className="sr-stage-head">
                  <span className="sr-eyebrow">
                    {de ? 'Die Vokalzeichen' : 'Harekeler'}
                  </span>
                  <h2>{de ? lesson.step1TitleDe : lesson.step1TitleTr}</h2>
                  <p>{de ? lesson.step1LeadDe : lesson.step1LeadTr}</p>
                </div>

                <div className="sf-vowels-strip">
                  {vowelCards.map((vc, idx) => {
                    const isNow = idx === lesson.activeVowelIndex;
                    return (
                      <div key={vc.tr} className={`sf-vowel-card ${isNow ? 'is-now' : ''}`}>
                        <span className="sf-vowel-glyph font-quran" lang="ar" dir="rtl">
                          {vc.glyph}
                        </span>
                        <span className="sf-vowel-name">
                          {de ? vc.de : vc.tr}
                          {isNow ? (de ? ' (Jetzt)' : ' (Şimdi)') : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="sf-spotlight">
                  {sampleThin && (
                    <button
                      type="button"
                      className="sf-sample-btn"
                      aria-label={sampleThin.char}
                      onClick={() => playItem(sampleThin)}
                    >
                      <span className="sf-sample-tag">
                        {de ? lesson.posTagDe : lesson.posTagTr}
                      </span>
                      <span className="sf-sample-ar font-quran" lang="ar" dir="rtl">
                        {sampleThin.char}
                      </span>
                    </button>
                  )}

                  <div className="sf-spotlight-copy">
                    <strong>{de ? lesson.ruleTitleDe : lesson.ruleTitleTr}</strong>
                    <p>{de ? lesson.ruleDescDe : lesson.ruleDescTr}</p>
                  </div>

                  {sampleThick && (
                    <button
                      type="button"
                      className="sf-sample-btn is-thick"
                      aria-label={sampleThick.char}
                      onClick={() => playItem(sampleThick)}
                    >
                      <span className="sf-sample-tag">
                        {de ? lesson.posTagDe : lesson.posTagTr}
                      </span>
                      <span className="sf-sample-ar font-quran" lang="ar" dir="rtl">
                        {sampleThick.char}
                      </span>
                    </button>
                  )}
                </div>
              </div>
              <div className="lesson-column">
                <div className="sr-stage-head">
                  <span className="sr-eyebrow is-red">
                    {de ? 'Klangunterschied' : 'Ses Farkını Duy'}
                  </span>
                  <h2>{de ? lesson.contrastTitleDe : lesson.contrastTitleTr}</h2>
                  <p>
                    {de
                      ? 'Tippe in jedem Paar nacheinander auf beide Buchstaben und höre den Unterschied zwischen hell und dunkel.'
                      : 'Her çiftteki iki harfe sırayla dokun ve ince ile kalın ses farkını kulağınla ayırt et.'}
                  </p>
                </div>

                <div className="sf-pairs-grid">
                  {lesson.contrastPairs.map((pair) => {
                    const thin = letterById(pair.thinId);
                    const thick = letterById(pair.thickId);
                    if (!thin || !thick) return null;
                    return (
                      <div key={pair.id} className="sf-pair-card">
                        <button
                          type="button"
                          className="sf-pair-btn"
                          aria-label={thin.char}
                          onClick={() => playItem(thin)}
                        >
                          <span className="sf-pair-ar font-quran" lang="ar" dir="rtl">
                            {thin.char}
                          </span>
                          <span className="sf-pair-lbl">
                            {de ? lesson.thinChipDe : lesson.thinChipTr}
                          </span>
                        </button>
                        <span className="sf-pair-vs" aria-hidden="true">↔</span>
                        <button
                          type="button"
                          className="sf-pair-btn is-thick"
                          aria-label={thick.char}
                          onClick={() => playItem(thick)}
                        >
                          <span className="sf-pair-ar font-quran" lang="ar" dir="rtl">
                            {thick.char}
                          </span>
                          <span className="sf-pair-lbl">
                            {de ? lesson.thickChipDe : lesson.thickChipTr}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {sampleRa && (
                  <div className="sr-ra-card">
                    <button
                      type="button"
                      className="sr-ra-btn font-quran"
                      lang="ar"
                      dir="rtl"
                      aria-label={sampleRa.char}
                      onClick={() => playItem(sampleRa)}
                    >
                      {sampleRa.char}
                    </button>
                    <div className="sr-ra-copy">
                      <strong>{de ? lesson.raTitleDe : lesson.raTitleTr}</strong>
                      <span>{de ? lesson.raDescDe : lesson.raDescTr}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 1 && (
            <>
              <div className="sf-grid-head">
                <div>
                  <h2>{de ? lesson.gridTitleDe : lesson.gridTitleTr}</h2>
                  <p>
                    {readIds.size} / {lesson.letters.length}{' '}
                    {de ? 'gelesen · Von rechts nach links tippen' : 'okundu · Sağdan sola sırayla dokun'}
                  </p>
                </div>

                <div className="sr-filter-row" role="group" aria-label={de ? 'Filter' : 'Filtre'}>
                  {[
                    ['all', de ? 'Alle (28)' : 'Tümü (28)'],
                    ['thick', de ? 'Dunkel (7)' : 'Kalın (7)'],
                    ['ra', lesson.raFilterLabel],
                    ['thin', de ? 'Hell (20)' : 'İnce (20)'],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      className={`sr-filter-btn ${filterKind === k ? 'is-active' : ''}`}
                      aria-pressed={filterKind === k}
                      onClick={() => setFilterKind(k)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sf-grid" dir="rtl" role="list">
                {lesson.letters.map((item) => {
                  const matches = filterKind === 'all' || item.kind === filterKind;
                  const done = readIds.has(item.id);
                  const cls = ['sf-tile', 'font-quran'];
                  if (done) cls.push('is-done');
                  if (item.kind === 'thick') cls.push('is-thick');
                  if (item.kind === 'ra') cls.push('is-ra');
                  if (!matches) cls.push('is-dim');

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="listitem"
                      className={cls.join(' ')}
                      aria-label={item.char}
                      onClick={() => playItem(item, true)}
                    >
                      {done && (
                        <span className="sf-tile-check" aria-hidden="true">
                          <Check size={13} />
                        </span>
                      )}
                      <span lang="ar">{item.char}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </section>

      </div>
    </div>
    <FocusNavigation />
  </>);
}
