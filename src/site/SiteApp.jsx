import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { isDarkTheme, normalizeTheme } from '../utils/themes.js';
import { LessonDraft, savePracticeOrigin, restoreScroll } from './utils/lessonState.js';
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
import LessonEzanPage from './pages/LessonEzanPage.jsx';
import LessonEzanAmentuPage from './pages/LessonEzanAmentuPage.jsx';
import LessonTesbihatPage from './pages/LessonTesbihatPage.jsx';
import LessonSurahPage from './pages/LessonSurahPage.jsx';
import LessonFarzPage from './pages/LessonFarzPage.jsx';
import TopicHubPage from './pages/TopicHubPage.jsx';
import SiteShortcutsHelp from './components/SiteShortcutsHelp.jsx';
import SiteDynamicIsland from './components/SiteDynamicIsland.jsx';
import SiteLessonTrail from './components/SiteLessonTrail.jsx';
import SiteFeedbackModal, { OPEN_FEEDBACK_EVENT } from './components/SiteFeedbackModal.jsx';
import {
  SITE_ACTIVITIES,
  SITE_SECTIONS,
  findLessonTrail,
  findTopicByHubSlug,
  getNextStepForLesson,
  lessonActivityDefaults,
} from './data/siteCurriculum.js';
import {
  markActivityCompleted,
  markActivityPlayed,
  activityProgressKey, loadSiteProgress, markCardStudied,
  markLessonVisited,
} from './utils/siteProgress.js';
import './styles/site-base.css';
import './styles/site-minimal-scroll.css';

const SiteActivityPage = lazy(() => import('./pages/SiteActivityPage.jsx'));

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

const PRAYER_ROUTE_MAP = {
  '/ders/ezan-duasi': 'ezan-duasi',
  '/ders/ezan-duasi-amentu': 'ezan-duasi',
  '/ders/amentu': 'amentu',
  '/ders/subhaneke': 'subhaneke',
  '/ders/ettahiyyatu': 'ettahiyyatu',
  '/ders/salli': 'salli',
  '/ders/barik': 'barik',
  '/ders/rabbena-atina': 'rabbena-atina',
  '/ders/rabbenagfirli': 'rabbenagfirli',
  '/ders/kunut-1': 'kunut-1',
  '/ders/kunut-2': 'kunut-2',
};

const SURAH_ROUTE_MAP = {
  '/ders/fatiha': 'fatiha',
  '/ders/fil': 'fil',
  '/ders/kureys': 'kureys',
  '/ders/maun': 'maun',
  '/ders/kevser': 'kevser',
  '/ders/kafirun': 'kafirun',
  '/ders/nasr': 'nasr',
  '/ders/tebbet': 'tebbet',
  '/ders/ihlas': 'ihlas',
  '/ders/felak': 'felak',
  '/ders/nas': 'nas',
  '/ders/ayetel-kursi': 'ayetel-kursi',
};

const FARZ_ROUTE_MAP = {
  '/ders/islam-iman-sartlari': 'islam-iman',
  '/ders/temizlik-farzlari': 'temizlik',
  '/ders/namaz-farzlari': 'namaz',
};

const LAST_SECTION_KEY = 'elifba_site_last_section_v1';

function findRouteContext(routePath) {
  if (!routePath || routePath === '/') return null;
  if (routePath.startsWith('/etkinlik/')) {
    const activityKey = SITE_ACTIVITIES.find(item => item.route === routePath)?.key;
    return { quickTab: 'activities', sectionId: 1, topicId: null, activityKey };
  }
  for (const sec of SITE_SECTIONS) {
    for (const topic of sec.topics) {
      if (
        topic.route === routePath ||
        topic.hubRoute === routePath ||
        topic.subtopics?.some(sub => sub.route === routePath)
      ) {
        return { quickTab: 'sections', sectionId: sec.id, topicId: topic.id };
      }
    }
  }
  return null;
}

function loadLastHomeContext() {
  try {
    const raw = window.sessionStorage?.getItem(LAST_SECTION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.sectionId === 'all' || Number.isFinite(parsed.sectionId))) {
        return {
          quickTab: parsed.quickTab === 'activities' ? 'activities' : 'sections',
          sectionId: parsed.sectionId,
          topicId: parsed.topicId || null,
          activityKey: parsed.activityKey,
        };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return { quickTab: 'sections', sectionId: 1, topicId: 'sec-1-topic-1' };
}

export default function SiteApp({
  path,
  store,
  setStore,
  storageError,
}) {
  const contentRef = useRef(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [islandOpen, setIslandOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const lastLesson = useRef(null);
  const lessonDraft = React.useMemo(() => ({ ...history.state?.lesson }), [path]);
  const openFromPage = to => {
    if (!to.startsWith('/etkinlik/')) return navigate(to);
    savePracticeOrigin(contentRef.current, lessonDraft, path.startsWith('/konu/'));
    navigate(to, { state: { source: path, defaults: lessonActivityDefaults(path) } });
  };
  const [homeContext, setHomeContext] = useState(() => findRouteContext(path) || loadLastHomeContext());
  const lang = store.lang;
  const de = lang === 'de';
  const theme = normalizeTheme(store.theme);
  const speed = store.reader?.preferences?.speed || 1;

  useEffect(() => {
    const onOpenFeedback = () => setFeedbackOpen(true);
    window.addEventListener(OPEN_FEEDBACK_EVENT, onOpenFeedback);
    return () => window.removeEventListener(OPEN_FEEDBACK_EVENT, onOpenFeedback);
  }, []);

  useEffect(() => {
    stopCurrentAudio();
    window.speechSynthesis?.cancel();
    setIslandOpen(false);
    contentRef.current?.focus({ preventScroll: true });
    if (path.startsWith('/ders/')) markLessonVisited(path);
    restoreScroll(contentRef.current);

    const ctx = findRouteContext(path);
    if (ctx) {
      lastLesson.current = ctx.topicId ? path : null;
      setHomeContext(ctx);
      try {
        window.sessionStorage?.setItem(LAST_SECTION_KEY, JSON.stringify(ctx));
      } catch {
        // Ignore storage errors
      }
    }


  }, [path]);

  // Global keyboard shortcuts (active outside text inputs)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target?.closest?.('dialog[open]')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShortcutsOpen(false);
        setIslandOpen((v) => !v);
        return;
      }
      if (e.ctrlKey || e.metaKey) return;
      const tag = e.target?.tagName?.toLowerCase();
      const inInput = tag === 'input' || tag === 'select' || tag === 'textarea' || e.target?.isContentEditable;

      if (e.key === 'Escape') {
        if (islandOpen) {
          setIslandOpen(false);
          return;
        }
        if (shortcutsOpen) {
          setShortcutsOpen(false);
          return;
        }
        if (inInput) {
          e.target.blur();
          return;
        }
        stopCurrentAudio();
        window.speechSynthesis?.cancel();
        return;
      }

      if (inInput || islandOpen) return;

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }

      if (shortcutsOpen) return;

      if (e.key === '/') {
        const searchEl = document.querySelector('[data-site-search="true"]');
        if (searchEl) {
          e.preventDefault();
          searchEl.focus();
        }
        return;
      }

      if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        const sel = e.key === 'ArrowLeft' ? '.sr-nav-prev:not(:disabled)' : '.sr-nav-next:not(:disabled)';
        const btn = document.querySelector(sel);
        if (btn) {
          e.preventDefault();
          btn.click();
        }
        return;
      }

      if (e.altKey) return;

      const lower = e.key.toLowerCase();
      if (lower === 'h' && path !== '/') {
        e.preventDefault();
        navigate('/');
        return;
      }
      if (lower === 't') {
        e.preventDefault();
        const nextTheme = isDarkTheme(theme) ? 'aqua' : 'dark';
        setStore((s) => ({
          ...s,
          theme: nextTheme,
          reader: { ...s.reader, preferences: { ...s.reader.preferences, theme: nextTheme } },
        }));
        return;
      }
      if (lower === 'k') {
        const btn = document.querySelector('.sr-narrate-btn');
        if (btn) {
          e.preventDefault();
          btn.click();
        }
        return;
      }
      if (lower === 'v') {
        const btn = document.querySelector('.sm-mode-btn:not(.is-active)');
        if (btn) {
          e.preventDefault();
          btn.click();
        }
        return;
      }
      if (lower === 's') {
        const btn = Array.from(document.querySelectorAll('.sm-tool-actions .sm-tool-btn')).find((b) =>
          /karıştır|mischen/i.test(b.textContent || '')
        );
        if (btn) {
          e.preventDefault();
          btn.click();
        }
        return;
      }
      if (e.key === ' ' && tag !== 'button' && tag !== 'a') {
        const btn = document.querySelector('.sm-play-row-btn');
        if (btn) {
          e.preventDefault();
          btn.click();
        }
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        const jumps = document.querySelectorAll('.sm-jump-btn');
        const idx = Number(e.key) - 1;
        if (jumps[idx]) {
          e.preventDefault();
          jumps[idx].click();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [path, shortcutsOpen, islandOpen, theme, setStore]);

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
        initialQuickTab={homeContext.quickTab}
        initialSectionId={homeContext.sectionId}
        returnRoute={lastLesson.current}
        initialExpandedTopicId={homeContext.topicId}
        initialActivityKey={homeContext.activityKey}
        onNavigate={(to) => navigate(to)}
        ebookHref={routeUrl('/ekitap')}
        onOpenShortcuts={() => setShortcutsOpen(true)}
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
        onOpenQuiz={() => openFromPage('/etkinlik/harf-testi')}
        onOpenLettersTable={() => navigate('/ders/kuran-harfleri')}
        onOpenMixed={() => navigate('/ders/kuran-harfleri/karisik')}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
      />
    );
  } else if (path === '/ders/kuran-harfleri/karisik') {
    const nextStep = getNextStepForLesson(path);
    content = (
      <LessonMixedReadingPage
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onNext={nextStep ? () => navigate(nextStep.route) : undefined}
        nextLabel={nextStep ? (de ? nextStep.labelDe : nextStep.labelTr) : undefined}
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
    const nextStep = getNextStepForLesson(path);
    content = (
      <LessonFethaWordsPage
        key={`vowel-words-${vowelKey}`}
        vowelKey={vowelKey}
        lang={lang}
        speed={speed}
        theme={theme}
        effects={store.effects}
        onGoHome={() => navigate('/')}
        onNext={nextStep ? () => navigate(nextStep.route) : undefined}
        nextLabel={nextStep ? (de ? nextStep.labelDe : nextStep.labelTr) : undefined}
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
  } else if (path === '/ders/ezan') {
    content = (
      <LessonEzanPage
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
  } else if (PRAYER_ROUTE_MAP[path]) {
    const prayerId = PRAYER_ROUTE_MAP[path];
    content = (
      <LessonEzanAmentuPage
        key={`prayer-${prayerId}`}
        prayerId={prayerId}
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
  } else if (path === '/ders/tesbihat') {
    content = (
      <LessonTesbihatPage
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
  } else if (SURAH_ROUTE_MAP[path]) {
    const surahId = SURAH_ROUTE_MAP[path];
    content = (
      <LessonSurahPage
        key={`surah-${surahId}`}
        surahId={surahId}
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
  } else if (FARZ_ROUTE_MAP[path]) {
    const topicId = FARZ_ROUTE_MAP[path];
    content = (
      <LessonFarzPage
        key={`farz-${topicId}`}
        topicId={topicId}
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
  } else if (path.startsWith('/konu/')) {
    const slug = path.slice('/konu/'.length);
    const match = findTopicByHubSlug(slug);
    if (match) {
      content = (
        <TopicHubPage
          section={match.section}
          topic={match.topic}
          lang={lang}
          theme={theme}
          effects={store.effects}
          ebookHref={routeUrl('/ekitap')}
          onLangChange={handleLangChange}
          onThemeChange={handleThemeChange}
          onEffectsChange={handleEffectsChange}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          onGoHome={() => navigate('/')}
          onNavigate={openFromPage}
        />
      );
    } else {
      content = (
        <div className="site-not-found">
          <h1>{de ? 'Thema nicht gefunden' : 'Konu bulunamadı'}</h1>
          <Link to="/" className="site-btn-primary">
            {de ? 'Zur Startseite' : 'Anasayfaya Dön'}
          </Link>
        </div>
      );
    }
  } else if (path.startsWith('/etkinlik/')) {
    const { source, defaults = {} } = history.state || {};
    const exitLabel = source?.startsWith('/ders/') ? (de ? 'Zur Lektion' : 'Derse dön')
      : source?.startsWith('/konu/') ? (de ? 'Zum Thema' : 'Konuya dön')
      : (de ? 'Zu den Spielen' : 'Etkinliklere dön');
    const activityRoute = path.slice('/etkinlik/'.length);
    const currentAct = SITE_ACTIVITIES.find(item => item.route === path);
    content = (
      <Suspense fallback={<div className="site-not-found"><p>{de ? 'Laden...' : 'Yükleniyor...'}</p></div>}>
        <SiteActivityPage
          key={`act-${activityRoute}`}
          activityRoute={activityRoute}
          activity={currentAct}
          defaults={defaults}
          studiedCards={currentAct?.id === 'makhraj' ? loadSiteProgress().activities[currentAct.key]?.cards : undefined}
          onStudy={id => markCardStudied(currentAct.key, id)}
          exitLabel={exitLabel}
          onStart={dua => currentAct && markActivityPlayed(activityProgressKey(currentAct.key, dua))}
          onModeChange={(mode, dua) => navigate('/etkinlik/kunut/' + mode, {
            replace: true, state: { source, defaults: { dua } },
          })}
          onReviewRule={step => navigate('/ders/kuran-harfleri/kurallar', {
            state: { lesson: { step } },
          })}
          lang={lang}
          speed={speed}
          theme={theme}
          effects={store.effects}
          progress={store.bookActivities || {}}
          onFinish={(_page, _id, res) => {
            if (!currentAct) return;
            let best = '';
            if (res && Number.isFinite(res.score) && Number.isFinite(res.total) && res.total > 0) {
              best = `${res.score}/${res.total}`;
            } else if (res && Number.isFinite(res.correct) && Number.isFinite(res.total) && res.total > 0) {
              best = `${res.correct}/${res.total}`;
            }
            markActivityCompleted(activityProgressKey(currentAct.key, res?.dua), best);
          }}
          onEffectsChange={handleEffectsChange}
          onGoHome={() => source ? history.back() : navigate('/', { replace: true })}
        />
      </Suspense>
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

  const activeTrail = path.startsWith('/ders/') ? findLessonTrail(path) : null;
  const hasLessonTrail = Boolean(activeTrail?.siblings && activeTrail.siblings.length > 1);

  return (
    <div className={`site-app ${path !== '/' ? 'has-island' : ''} ${hasLessonTrail ? 'has-lesson-trail' : ''}`}>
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

      {hasLessonTrail && (
        <SiteLessonTrail
          path={path}
          lang={lang}
          onNavigate={(to) => navigate(to)}
        />
      )}

      <main id="site-main-content" ref={contentRef} tabIndex={-1}>
        <LessonDraft.Provider key={path} value={lessonDraft}>{content}</LessonDraft.Provider>
      </main>

      {path.startsWith('/ders/') && <ReadingContinuation key={path} root={contentRef} de={de} />}

      {!path.startsWith('/etkinlik/') &&
        !PRAYER_ROUTE_MAP[path] &&
        !SURAH_ROUTE_MAP[path] &&
        path !== '/ders/ezan' &&
        path !== '/ders/tesbihat' && (
        <MediaStatus
          lang={lang}
          theme={theme}
          onSpeedChange={handleSpeedChange}
        />
      )}

      <SiteShortcutsHelp
        open={shortcutsOpen}
        lang={lang}
        onClose={() => setShortcutsOpen(false)}
      />

      <SiteDynamicIsland
        path={path}
        lang={lang}
        theme={theme}
        effects={store.effects}
        ebookHref={routeUrl('/ekitap')}
        open={islandOpen}
        onOpenChange={setIslandOpen}
        onNavigate={openFromPage}
        onLangChange={handleLangChange}
        onThemeChange={handleThemeChange}
        onEffectsChange={handleEffectsChange}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      <SiteFeedbackModal
        open={feedbackOpen}
        path={path}
        lang={lang}
        theme={theme}
        onClose={() => setFeedbackOpen(false)}
      />
    </div>
  );
}

// Indicate remaining prayer cards only when the desktop reading panel actually scrolls.
function ReadingContinuation({ root, de }) {
  const [remaining, setRemaining] = useState(0);
  const next = useRef(null);
  useEffect(() => {
    const panel = root.current?.querySelector('.sr-stage:has(.spr-grid)');
    if (!panel) return;
    const update = () => {
      const bottom = panel.getBoundingClientRect().bottom;
      const hidden = [...panel.querySelectorAll('.spr-card')].filter(card =>
        card.getBoundingClientRect().bottom > bottom + 1);
      next.current = hidden[0];
      setRemaining(hidden.length);
    };
    const observer = new ResizeObserver(update);
    const observeCards = () => {
      observer.disconnect();
      observer.observe(panel);
      panel.querySelectorAll('.spr-grid').forEach(grid => observer.observe(grid));
      update();
    };
    observeCards();
    const changes = new MutationObserver(observeCards);
    changes.observe(panel, { childList: true, subtree: true });
    panel.addEventListener('scroll', update);
    return () => {
      observer.disconnect();
      changes.disconnect();
      panel.removeEventListener('scroll', update);
    };
  }, [root]);
  if (!remaining) return null;
  return (
    <button className="reading-continuation" onClick={() => {
      next.current?.focus({ preventScroll: true });
      next.current?.scrollIntoView({ block: 'start' });
    }}>
      {de ? 'Weiter' : 'Devamı'} ({remaining}) ↓
    </button>
  );
}
