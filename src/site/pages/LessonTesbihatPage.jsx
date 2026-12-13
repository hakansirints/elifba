import React, { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, Home, RotateCcw, Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { TESBIHAT_STEPS } from '../data/siteTesbihatData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-ezan.css';
import '../styles/site-lesson-prayer.css';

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

export default function LessonTesbihatPage({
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
  const [step, setStep] = useState(0);
  const [showRead, setShowRead] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [memMode, setMemMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState(() => new Set());
  const [counts, setCounts] = useState(() => ({ 'ts-1': 0, 'ts-2': 0, 'ts-3': 0 }));
  const [arSize, setArSize] = useState(() => loadTileSize());

  const current = TESBIHAT_STEPS[step];

  useEffect(() => {
    return () => {
      stopCurrentAudio();
    };
  }, []);

  const playClip = (audioPath, label) => {
    if (!audioPath) return;
    stopCurrentAudio();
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

  const goStep = (idx) => {
    if (idx === step) return;
    stopCurrentAudio();
    sfx.playStar();
    setStep(idx);
    setRevealedIds(new Set());
  };

  const handleCardToggle = (item) => {
    if (!memMode) return;
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  const incrementCounter = (id, max) => {
    setCounts((prev) => {
      const nextVal = Math.min(max, (prev[id] || 0) + 1);
      if (nextVal === max) sfx.playStar();
      return { ...prev, [id]: nextVal };
    });
  };

  const resetCounter = (id) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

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
              <h1>{de ? 'Tesbihât für das Ritualgebet' : 'Namaz Tesbihâtı'}</h1>
              <span>
                {de ? '2. Teil · Bittgebete & Tesbihât' : '2. Bölüm · Namaz Duaları ve Tesbihât'}
              </span>
            </div>
          </div>

          <div className="sez-pills" role="tablist" aria-label={de ? 'Schritte' : 'Adımlar'}>
            {TESBIHAT_STEPS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={step === idx}
                className={`sez-pill ${step === idx ? 'is-active' : ''}`}
                onClick={() => goStep(idx)}
              >
                {de ? st.tabDe : st.tabTr}
              </button>
            ))}
          </div>

          <div className="sf-head-right">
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

        <section key={current.id} className="sr-stage" aria-live="polite">
          <div className="sez-sub-strip">
            <p>{de ? current.noteDe : current.noteTr}</p>

            <div className="sez-tools">
              <button
                type="button"
                className={`sm-tool-btn ${showRead ? 'is-on' : ''}`}
                aria-pressed={showRead}
                onClick={() => setShowRead((v) => !v)}
              >
                <span>
                  {de
                    ? `Aussprache: ${showRead ? 'An' : 'Aus'}`
                    : `Okunuş: ${showRead ? 'Açık' : 'Kapalı'}`}
                </span>
              </button>

              <button
                type="button"
                className={`sm-tool-btn ${showMeaning ? 'is-on' : ''}`}
                aria-pressed={showMeaning}
                onClick={() => setShowMeaning((v) => !v)}
              >
                <span>
                  {de
                    ? `Bedeutung: ${showMeaning ? 'An' : 'Aus'}`
                    : `Anlamı: ${showMeaning ? 'Açık' : 'Kapalı'}`}
                </span>
              </button>

              <button
                type="button"
                className={`sm-tool-btn ${memMode ? 'is-on' : ''}`}
                aria-pressed={memMode}
                onClick={() => {
                  setMemMode((v) => !v);
                  setRevealedIds(new Set());
                }}
              >
                {memMode ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
                <span>
                  {de
                    ? `Merkmodus: ${memMode ? 'An' : 'Aus'}`
                    : `Ezber: ${memMode ? 'Açık' : 'Kapalı'}`}
                </span>
              </button>
            </div>
          </div>

          <div className="spr-grid">
            {current.items.map((item) => {
              const isRevealed = revealedIds.has(item.id);
              const isHidden = memMode && !isRevealed;
              const cnt = counts[item.id] || 0;
              const isDone = Boolean(item.counterMax && cnt >= item.counterMax);

              return (
                <article
                  key={item.id}
                  className={[
                    'spr-card spr-tesbih-card',
                    isHidden ? 'is-ezber-hidden' : '',
                    isRevealed && memMode ? 'is-revealed' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleCardToggle(item)}
                >
                  <div className="spr-tesbih-meta">
                    <div className="spr-tesbih-badges">
                      <span className="spr-when-pill">{de ? item.whenDe : item.whenTr}</span>
                      {item.repeatTr && (
                        <span className="spr-repeat-pill">
                          {de ? item.repeatDe : item.repeatTr}
                        </span>
                      )}
                    </div>

                    {item.arAudio && (
                      <div className="spr-mini-audio-row">
                        <button
                          type="button"
                          className="spr-mini-audio"
                          onClick={(e) => {
                            e.stopPropagation();
                            playClip(item.arAudio, de ? item.okDe : item.okTr);
                          }}
                        >
                          <Volume2 size={12} aria-hidden="true" />
                          <span>{de ? 'AR' : 'Arapça'}</span>
                        </button>
                        <button
                          type="button"
                          className="spr-mini-audio"
                          onClick={(e) => {
                            e.stopPropagation();
                            playClip(
                              de ? item.deAudio : item.trAudio,
                              de ? `${item.okDe} · Bedeutung` : `${item.okTr} · Anlamı`
                            );
                          }}
                        >
                          <Volume2 size={12} aria-hidden="true" />
                          <span>{de ? 'DE' : 'Anlamı'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {showRead && (
                    <span className="spr-read">{de ? item.okDe : item.okTr}</span>
                  )}

                  <span className="spr-ar font-quran" lang="ar">
                    {item.ar}
                  </span>

                  {showMeaning && (
                    <span className="spr-meaning">{de ? item.meanDe : item.meanTr}</span>
                  )}

                  {item.counterMax && (
                    <div className="spr-zikir-bar">
                      <button
                        type="button"
                        className={`spr-zikir-btn ${isDone ? 'is-done' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          incrementCounter(item.id, item.counterMax);
                        }}
                      >
                        {isDone ? (
                          <Check size={13} aria-hidden="true" />
                        ) : (
                          <span>+1 ·</span>
                        )}
                        <span>
                          {cnt} / {item.counterMax}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="spr-zikir-reset"
                        onClick={(e) => {
                          e.stopPropagation();
                          resetCounter(item.id);
                        }}
                        aria-label={de ? 'Zurücksetzen' : 'Sıfırla'}
                        title={de ? 'Zurücksetzen' : 'Sıfırla'}
                      >
                        <RotateCcw size={13} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
