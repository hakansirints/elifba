import React, { useEffect, useRef } from 'react';
import { normalizeTheme } from '../utils/themes.js';
import { navigate } from '../utils/navigation.js';
import { routeUrl } from '../utils/urls.js';
import { stopCurrentAudio } from '../utils/audioPlayer.js';
import MediaStatus from '../components/common/MediaStatus.jsx';
import Link from '../components/common/Link.jsx';
import HomePage from './pages/HomePage.jsx';
import LessonLettersPage from './pages/LessonLettersPage.jsx';
import LessonLetterRulesPage from './pages/LessonLetterRulesPage.jsx';
import LessonMixedReadingPage from './pages/LessonMixedReadingPage.jsx';
import LessonPositionsPage from './pages/LessonPositionsPage.jsx';
import LessonFethaPage from './pages/LessonFethaPage.jsx';
import LessonFethaWordsPage from './pages/LessonFethaWordsPage.jsx';
import LessonMedPage from './pages/LessonMedPage.jsx';
import LessonCezimPage from './pages/LessonCezimPage.jsx';
import LessonCezimWordsPage from './pages/LessonCezimWordsPage.jsx';
import LessonSeddePage from './pages/LessonSeddePage.jsx';
import LessonSeddeWordsPage from './pages/LessonSeddeWordsPage.jsx';
import LessonTenvinPage from './pages/LessonTenvinPage.jsx';
import LessonRuleTopicPage from './pages/LessonRuleTopicPage.jsx';
import './styles/site-base.css';
import './styles/site-minimal-scroll.css';

const EXTRA_TOPIC_ROUTE_MAP = {
  '/ders/yuvarlak-te': 'yuvarlak-te',
  '/ders/ceker': 'ceker',
  '/ders/uzatan-harfler': 'uzatan-harfler',
  '/ders/hemze': 'hemze',
  '/ders/uzun-he': 'uzun-he',
  '/ders/uzun-he/ornekler': 'uzun-he-ornekler',
  '/ders/med-isareti': 'med-isareti',
  '/ders/lafzatullah': 'lafzatullah',
  '/ders/mukattaa': 'mukattaa',
  '/ders/el-takisi': 'el-takisi',
  '/ders/el-takisi/ornekler': 'el-takisi-ornekler',
};

export default function SiteApp({
  path,
  store,
  setStore,
  storageError,
}) {
  const contentRef = useRef(null);
  const lang = store.lang;
  const de = lang === 'de';
  const theme = normalizeTheme(store.theme);
  const speed = store.reader?.preferences?.speed || 1;

  useEffect(() => {
    stopCurrentAudio();
    window.speechSynthesis?.cancel();
    contentRef.current?.focus({ preventScroll: true });
  }, [path]);

  const handleLangChange = (nextLang) =>
    setStore((s) => ({ ...s, lang: nextLang }));

  const handleThemeChange = (nextTheme) =>
    setStore((s) => ({
      ...s,
      theme: normalizeTheme(nextTheme),
      reader: {
        ...s.reader,
        preferences: { ...s.reader.preferences, theme: normalizeTheme(nextTheme) },
      },
    }));

  const handleEffectsChange = (effects) =>
    setStore((s) => ({ ...s, effects }));

  const handleSpeedChange = (nextSpeed) =>
    setStore((s) => ({
      ...s,
      reader: {
        ...s.reader,
        preferences: { ...s.reader.preferences, speed: nextSpeed },
      },
    }));

  let content;
  if (path === '/') {
    content = (
      <HomePage
        lang={lang}
        theme={theme}
        effects={store.effects}
        speed={speed}
        onNavigate={(to) => navigate(to)}
        ebookHref={routeUrl('/ekitap')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/kuran-harfleri') {
    content = (
      <LessonLettersPage
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onOpenRules={() => navigate('/ders/kuran-harfleri/kurallar')}
        onOpenMixed={() => navigate('/ders/kuran-harfleri/karisik')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/kuran-harfleri/kurallar') {
    content = (
      <LessonLetterRulesPage
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onOpenLettersTable={() => navigate('/ders/kuran-harfleri')}
        onOpenMixed={() => navigate('/ders/kuran-harfleri/karisik')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/kuran-harfleri/karisik') {
    content = (
      <LessonMixedReadingPage
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onOpenLettersTable={() => navigate('/ders/kuran-harfleri')}
        onOpenRules={() => navigate('/ders/kuran-harfleri/kurallar')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/harf-bicimleri') {
    content = (
      <LessonPositionsPage
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/ustun' || path === '/ders/esre' || path === '/ders/otre') {
    const vowelKey = path.slice('/ders/'.length);
    content = (
      <LessonFethaPage
        key={`vowel-${vowelKey}`}
        vowelKey={vowelKey}
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onOpenExamples={() => navigate(`/ders/${vowelKey}/ornekler`)}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (
    path === '/ders/ustun/ornekler' ||
    path === '/ders/esre/ornekler' ||
    path === '/ders/otre/ornekler'
  ) {
    const vowelKey = path.split('/')[2];
    content = (
      <LessonFethaWordsPage
        key={`vowel-words-${vowelKey}`}
        vowelKey={vowelKey}
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (
    path === '/ders/med/elif' ||
    path === '/ders/med/ye' ||
    path === '/ders/med/vav' ||
    path === '/ders/med/ornekler'
  ) {
    const medKey = path.slice('/ders/med/'.length);
    content = (
      <LessonMedPage
        key={`med-${medKey}`}
        medKey={medKey}
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/cezim') {
    content = (
      <LessonCezimPage
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onOpenExamples={() => navigate('/ders/cezim/ornekler')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/cezim/ornekler') {
    content = (
      <LessonCezimWordsPage
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/sedde') {
    content = (
      <LessonSeddePage
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onOpenExamples={() => navigate('/ders/sedde/ornekler')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/sedde/ornekler') {
    content = (
      <LessonSeddeWordsPage
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (
    path === '/ders/tenvin/ustun' ||
    path === '/ders/tenvin/esre' ||
    path === '/ders/tenvin/otre'
  ) {
    const tenvinKey = path.slice('/ders/tenvin/'.length);
    content = (
      <LessonTenvinPage
        key={`tenvin-${tenvinKey}`}
        tenvinKey={tenvinKey}
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onNavigate={(to) => navigate(to)}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (EXTRA_TOPIC_ROUTE_MAP[path]) {
    const topicKey = EXTRA_TOPIC_ROUTE_MAP[path];
    content = (
      <LessonRuleTopicPage
        key={`topic-${topicKey}`}
        topicKey={topicKey}
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onNavigate={(to) => navigate(to)}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else {
    content = (
      <div className="site-not-found">
        <h1>{de ? 'Seite nicht gefunden' : 'Sayfa bulunamadı'}</h1>
        <p>
          {de
            ? 'Diese Lektion ist noch nicht verfügbar oder die Adresse ist ungültig.'
            : 'Aradığın sayfa henüz hazırlanmamış veya adres geçersiz.'}
        </p>
        <Link to="/" className="site-btn-primary">
          {de ? 'Zur Startseite' : 'Anasayfaya Dön'}
        </Link>
      </div>
    );
  }

  return (
    <div className="site-app">
      <a
        className="site-skip-link"
        href="#site-main-content"
        onClick={(e) => {
          e.preventDefault();
          contentRef.current?.focus();
        }}
      >
        {de ? 'Zum Inhalt' : 'İçeriğe geç'}
      </a>

      {storageError && (
        <p className="site-storage-warning" role="alert">
          {de
            ? 'Dein Browser konnte die Daten nicht speichern.'
            : 'Tarayıcın tercihlerini kaydedemedi.'}
        </p>
      )}

      <main id="site-main-content" ref={contentRef} tabIndex={-1}>
        {content}
      </main>

      <MediaStatus
        lang={lang}
        theme={theme}
        onSpeedChange={handleSpeedChange}
      />
    </div>
  );
}
