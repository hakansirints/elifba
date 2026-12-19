import React, { useEffect, useRef, useState } from 'react';
import { Check, Eye, EyeOff, RotateCcw, Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { TESBIHAT_STEPS } from '../data/siteTesbihatData.js';
import FocusNavigation, { useFocusSteps } from '../components/FocusNavigation.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-mixed.css';
import '../styles/site-lesson-ezan.css';
import '../styles/site-lesson-prayer.css';

export default function LessonTesbihatPage({
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const views = TESBIHAT_STEPS.map(item => de ? item.tabDe : item.tabTr);
  const { step, flow } = useFocusSteps({ steps: views.length, initialStep: history.state?.focusEntry === 'last' ? views.length - 1 : 0 });
  const containerRef = useRef(null);
  const [showRead, setShowRead] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [memMode, setMemMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState(() => new Set());
  const [counts, setCounts] = useState(() => ({ 'ts-1': 0, 'ts-2': 0, 'ts-3': 0 }));
  const { size: arSize, controls } = useLessonLetterSize(de);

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

  const goStep = (idx) => {
    if (idx === step) return;
    stopCurrentAudio();
    containerRef.current?.querySelector('.lesson-content-card')?.scrollTo(0, 0);
    flow.move(idx);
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

  return (<>
    <div
      className="sf-shell prayer-lesson"
      style={{ '--sf-ar-size': `${arSize}px`, '--sm-ar-size': `${arSize}px` }}
    >
      <div className="sf-container" ref={containerRef}>
        <LessonLayout sectionId={2} lang={lang} title={de ? 'Tesbihât für das Ritualgebet' : 'Namaz Tesbihâtı'}
          settings={<SiteSettingsMenu lang={lang} theme={theme} effects={effects}
            fontSize={controls} onLangChange={onLangChange} onThemeChange={onThemeChange}
            onEffectsChange={onEffectsChange} />}
          actions={
            <div className="sez-pills" role="group" aria-label={de ? 'Schritte' : 'Ders adımları'}>
              {views.map((view, idx) => (
                <button key={view} type="button" aria-pressed={step === idx}
                  className={'sez-pill' + (step === idx ? ' is-active' : '')} onClick={() => goStep(idx)}>
                  {view}
                </button>
              ))}
            </div>
          }>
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
        </LessonLayout>
      </div>
    </div>
    <FocusNavigation steps={{ index: step, labels: views, move: goStep }} />
  </>);
}
