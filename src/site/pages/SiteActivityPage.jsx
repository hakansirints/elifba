import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getAudioSnapshot, stopCurrentAudio, toggleCurrentAudio } from '../../utils/audioPlayer.js';
import { createActivityClock } from '../../utils/activityClock.js';
import { ActivitySession } from '../../ebook/components/ActivitySession.jsx';
import ActivityGuide from '../components/ActivityGuide.jsx';
import { isDarkTheme } from '../../utils/themes.js';
import ActivityDrawer from '../../ebook/components/ActivityDrawer.jsx';
import Page15QuizWorkshop from '../../ebook/components/Page15QuizWorkshop.jsx';
import KunutWorkshop from '../../ebook/components/KunutWorkshop.jsx';
import '../../ebook/styles/book-activities.css';
import '../../ebook/styles/page15-quiz.css';
import '../../ebook/styles/squirrel-game.css';
import '../../ebook/styles/kunut-workshop.css';
import '../styles/site-activity-host.css';
import '../styles/site-activity-layout.css';

export default function SiteActivityPage({
  activityRoute,
  activity,
  onStart, defaults, exitLabel, onReviewRule, studiedCards, onStudy,
  onModeChange,
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  progress = {},
  onFinish,
  onEffectsChange,
  onGoHome,
}) {
  const de = lang === 'de';
  const dark = isDarkTheme(theme);
  const hostClass = `site-activity-host book-reader${dark ? ' reader-theme-dark' : ''}`;
  const [options, setOptions] = useState(null);
  const [paused, setPaused] = useState(false);
  const [clock] = useState(createActivityClock);
  const started = useRef(false);
  const resumeAudio = useRef(false);
  const focusBeforeHelp = useRef(null);
  const start = settings => {
    if (started.current) return;
    started.current = true;
    setOptions(settings);
    onStart(settings.dua);
  };
  const help = useCallback(() => {
    if (!focusBeforeHelp.current) focusBeforeHelp.current = document.activeElement;
    clock.pause();
    if (getAudioSnapshot()?.status === 'playing') {
      resumeAudio.current = true;
      toggleCurrentAudio();
    }
    setPaused(true);
  }, [clock]);
  const resume = () => {
    if (resumeAudio.current && getAudioSnapshot()?.status === 'paused') toggleCurrentAudio();
    resumeAudio.current = false;
    clock.resume();
    setPaused(false);
    const previous = focusBeforeHelp.current;
    focusBeforeHelp.current = null;
    requestAnimationFrame(() => previous?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    return () => {
      clock.clear();
      stopCurrentAudio();
    };
  }, [clock]);

  useEffect(() => {
    if (!options || activity?.id !== 'squirrel') return;
    const orientation = window.matchMedia('(orientation: landscape)');
    orientation.addEventListener('change', help);
    return () => orientation.removeEventListener('change', help);
  }, [activity, options, help]);

  if (!activity) return <button className="activity-btn" onClick={onGoHome}>{de ? 'Zurück' : 'Geri'}</button>;
  if (!options) return (
    <div className={`${hostClass} game-intro`}>
      <ActivityGuide defaults={defaults} exitLabel={exitLabel} activity={activity} lang={lang} onStart={start} onClose={onGoHome} />
    </div>
  );
  return (
    <ActivitySession.Provider value={{ options, de, clock, paused, help, replay: dua => onStart(dua || options.dua) }}>
      <Workshop {...{ activityRoute, hostClass, exitLabel, onReviewRule, studiedCards, onStudy, lang, speed, effects, progress, onFinish, onEffectsChange, onGoHome, onModeChange }} />
      {paused && <div className={`${hostClass} game-help-layer`}>
        <ActivityGuide defaults={defaults} exitLabel={exitLabel} activity={activity} lang={lang} paused onStart={resume} onClose={onGoHome} />
      </div>}
    </ActivitySession.Provider>
  );
}

function Workshop({ activityRoute, hostClass, exitLabel, onReviewRule, studiedCards, onStudy, lang, speed, effects, progress, onFinish, onEffectsChange, onGoHome, onModeChange }) {
  const finish = useCallback((page, id, result) => onFinish?.(page, id, result), [onFinish]);

  // /etkinlik/harf-testi
  if (activityRoute === 'harf-testi') {
    return (
      <div className={`${hostClass} is-framed`}>
        <div className="site-activity-card-shell">
          <Page15QuizWorkshop
            lang={lang}
            speed={speed}
            closeMode
            backLabel={exitLabel}
            onReviewRule={onReviewRule}
            onBack={onGoHome}
            onFinish={(res) => onFinish?.(15, 'quiz', res)}
          />
        </div>
      </div>
    );
  }

  // /etkinlik/kunut/:mode (ladder | train | eraser)
  if (activityRoute.startsWith('kunut/')) {
    const mode = activityRoute.slice('kunut/'.length) || 'ladder';
    return (
      <div className={`${hostClass} is-framed`}>
        <div className="site-activity-card-shell">
          <KunutWorkshop
            initialMode={mode}
            backLabel={exitLabel}
            onModeChange={onModeChange}
            lang={lang}
            speed={speed}
            closeMode
            onBack={onGoHome}
            onFinish={(res) => onFinish?.(53, `kunut_${mode}`, res)}
          />
        </div>
      </div>
    );
  }

  // /etkinlik/:page/:activityId
  const [pageStr, actId] = activityRoute.split('/');
  const pageNum = Number(pageStr) || 14;

  return (
    <div className={hostClass}>
      <ActivityDrawer
        pages={[pageNum]}
        initialPage={pageNum}
        initialSession={actId || null}
        studiedCards={studiedCards}
        onStudy={onStudy}
        exitLabel={exitLabel}
        hideBack
        lang={lang}
        speed={speed}
        progress={progress}
        effects={effects}
        onEffectsChange={onEffectsChange}
        onFinish={finish}
        onClose={onGoHome}
      />
    </div>
  );
}
