import React, { useEffect } from 'react';
import { stopCurrentAudio } from '../../utils/audioPlayer.js';
import ActivityDrawer from '../../ebook/components/ActivityDrawer.jsx';
import Page15QuizWorkshop from '../../ebook/components/Page15QuizWorkshop.jsx';
import KunutWorkshop from '../../ebook/components/KunutWorkshop.jsx';
import '../../ebook/styles/book-activities.css';
import '../../ebook/styles/page15-quiz.css';
import '../../ebook/styles/squirrel-game.css';
import '../../ebook/styles/kunut-workshop.css';

export default function SiteActivityPage({
  activityRoute,
  lang = 'tr',
  speed = 1,
  effects = true,
  progress = {},
  onFinish,
  onEffectsChange,
  onGoHome,
}) {
  const de = lang === 'de';

  useEffect(() => {
    return () => {
      stopCurrentAudio();
    };
  }, []);

  // /etkinlik/harf-testi
  if (activityRoute === 'harf-testi') {
    return (
      <div className="site-activity-host">
        <Page15QuizWorkshop
          lang={lang}
          speed={speed}
          backLabel={de ? 'Startseite' : 'Anasayfa'}
          onBack={onGoHome}
          onFinish={(res) => onFinish?.(15, 'quiz', res)}
        />
      </div>
    );
  }

  // /etkinlik/kunut/:mode (ladder | train | eraser)
  if (activityRoute.startsWith('kunut/')) {
    const mode = activityRoute.slice('kunut/'.length) || 'ladder';
    return (
      <div className="site-activity-host">
        <KunutWorkshop
          initialMode={mode}
          lang={lang}
          speed={speed}
          backLabel={de ? 'Startseite' : 'Anasayfa'}
          onBack={onGoHome}
          onFinish={(res) => onFinish?.(53, `kunut_${mode}`, res)}
        />
      </div>
    );
  }

  // /etkinlik/:page/:activityId
  const [pageStr, actId] = activityRoute.split('/');
  const pageNum = Number(pageStr) || 14;

  return (
    <ActivityDrawer
      pages={[pageNum]}
      initialPage={pageNum}
      initialSession={actId || null}
      lang={lang}
      speed={speed}
      progress={progress}
      effects={effects}
      onEffectsChange={onEffectsChange}
      onFinish={(p, id, res) => onFinish?.(p, id, res)}
      onClose={onGoHome}
    />
  );
}
