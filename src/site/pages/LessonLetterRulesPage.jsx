import LessonLayout from '../components/LessonLayout.jsx';
import LetterRulesOverview from '../components/LetterRulesOverview.jsx';
import FocusNavigation, { useFocusSteps } from '../components/FocusNavigation.jsx';
import { useLessonState } from '../utils/lessonState.js';
import React, { useEffect, useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { LETTERS } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import '../styles/site-lesson-rules.css';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';

const PAGE15_NARRATION = {
  tr: 'assets/audio/turkish/turkce_16.mp3',
  de: 'assets/audio/german/almanca_15.mp3',
};

function loadTileSize() {
  try {
    const n = Number(window.localStorage?.getItem(SIZE_KEY));
    if (Number.isFinite(n) && n >= SIZE_MIN && n <= SIZE_MAX) return n;
  } catch {
    // Ignore storage errors
  }
  return SIZE_DEFAULT;
}

export default function LessonLetterRulesPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const { step, flow } = useFocusSteps({ steps: 2 });
  useEffect(() => {
    if (step === 1) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [step]);

  const [arSize, setArSize] = useState(() => loadTileSize());
  const [summaryFilter, setSummaryFilter] = useLessonState('summaryFilter', 'all');

  const alphabet28 = useMemo(() => LETTERS.filter((l) => l.id !== 28), []);

  const playLetter = (letter) => {
    if (!letter?.audio) return;
    stopCurrentAudio();

    playAudioFile(letter.audio, {
      label: letter.char,
      speed,
      presentation: 'quiet',
    });
  };

  const playNarration = () => {
    stopCurrentAudio();
    const audioPath = PAGE15_NARRATION[lang] || PAGE15_NARRATION.tr;
    const label = de
      ? 'Kur’an-Buchstaben · Erklärung'
      : 'Kur’an Harfleri · Konu Anlatımı';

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

  const miniTileClass = (letter) => {
    const cls = ['sr-mini-tile', 'font-quran'];
    if (summaryFilter === 'all') return cls.join(' ');
    if (summaryFilter === 'thick' && letter.kind === 'thick') {
      cls.push('is-lit-red');
    } else if (summaryFilter === 'lisp' && letter.lisp) {
      cls.push('is-lit-blue');
    } else if (summaryFilter === 'ra' && letter.kind === 'variable') {
      cls.push('is-lit-green');
    } else if (summaryFilter === 'nonjoin' && letter.nonJoin) {
      cls.push('is-lit-gold');
    } else {
      cls.push('is-dim');
    }
    return cls.join(' ');
  };

  return (<>
    <div className="sr-shell" style={{ '--sr-ar-size': `${arSize}px` }}>
      <div className="sr-container">
        <LessonLayout
          sectionId={1}
          lang={lang}
          title={de ? 'Buchstabenregeln' : 'Harf Kuralları'}
          description={de ? 'Vier Regeln und Übersicht' : 'Dört kural ve canlı özet'}
          inlineDescription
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
            <button
              type="button"
              className="sr-narrate-btn"
              onClick={playNarration}
            >
              <Volume2 size={15} aria-hidden="true" />
              <span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
            </button>
          }
        >
          <div className="rules-view-switch" role="group" aria-label={de ? 'Lektionsansicht' : 'Ders görünümü'}>
            {[de ? 'Vier Regeln' : 'Dört kural', de ? 'Übersicht' : 'Canlı özet'].map((label, index) => (
              <button
                key={index}
                type="button"
                className="sr-filter-btn"
                aria-pressed={step === index}
                onClick={event => {
                  if (step === index) return;
                  stopCurrentAudio();
                  event.currentTarget.closest('.lesson-content-card')?.scrollTo(0, 0);
                  flow.move(index);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <section key={step} className="sr-stage rules-stage" aria-live="polite">
            {step === 0 ? (
              <LetterRulesOverview de={de} playLetter={playLetter} />
            ) : (
              <>
                <div className="sr-stage-head">
                  <p>
                    {de
                      ? 'Wähle unten eine Regel aus, um die passenden Buchstaben sofort hervorzuheben.'
                      : 'Aşağıdan bir kural seçerek ilgili harflerin 28 harflik alfabede nasıl öne çıktığını gör.'}
                  </p>
                </div>

                <div className="sr-filter-row" role="group" aria-label={de ? 'Regelfilter' : 'Kural filtresi'}>
                  {[
                    ['all', de ? 'Alle (28)' : 'Tümü (28)'],
                    ['thick', de ? 'Dunkel (7)' : 'Kalın (7)'],
                    ['lisp', de ? 'Lispelnd (3)' : 'Peltek (3)'],
                    ['ra', 'ر (1)'],
                    ['nonjoin', de ? 'Nicht verb. (6)' : 'Birleşmeyen (6)'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`sr-filter-btn ${summaryFilter === key ? 'is-active' : ''}`}
                      aria-pressed={summaryFilter === key}
                      onClick={() => setSummaryFilter(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="sr-mini-grid" dir="rtl" role="list">
                  {alphabet28.map((letter) => (
                    <button
                      key={letter.id}
                      type="button"
                      role="listitem"
                      className={miniTileClass(letter)}
                      aria-label={letter.char}
                      onClick={() => playLetter(letter)}
                    >
                      <span lang="ar">{letter.char}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>
        </LessonLayout>
      </div>
    </div>
    <FocusNavigation flow={flow} forwardLabel={de ? 'Übersicht' : 'Canlı özet'} />
  </>);
}
