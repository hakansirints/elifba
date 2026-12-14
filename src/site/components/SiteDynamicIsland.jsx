import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gamepad2,
  Home,
  Keyboard,
  MessageSquarePlus,
  Play,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FlagDE, FlagTR } from '../../components/common/CountryFlags.jsx';
import { sfx } from '../../utils/audioPlayer.js';
import { THEMES } from '../../utils/themes.js';
import {
  SITE_ACTIVE_LESSONS, SITE_ACTIVITIES, SITE_SECTIONS, SITE_MAIN_SECTIONS, lessonActivityDefaults,
  findLessonTrail,
  getLessonActivities,
} from '../data/siteCurriculum.js';
import {
  getActivityEntry, getTrailProgress,
  markLessonCompleted,
  resetActivityProgress,
  resetAllSiteProgress,
  resetLessonProgress,
  useSiteProgress,
} from '../utils/siteProgress.js';
import { openSiteFeedback } from './SiteFeedbackModal.jsx';
import TopicBranch from './TopicBranch.jsx';
import { searchSections } from '../utils/topicTree.js';
import '../styles/site-dynamic-island.css';

export default function SiteDynamicIsland({
  focusMode,
  path,
  lang = 'tr',
  theme = 'aqua',
  effects = true,
  ebookHref,
  open = false,
  onOpenChange,
  onNavigate,
  onLangChange,
  onThemeChange,
  onEffectsChange,
  onOpenShortcuts,
}) {
  const de = lang === 'de';
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const [sectionId, setSectionId] = useState(1);
  const [topicId, setTopicId] = useState(null);
  const [query, setQuery] = useState('');
  const [activeSheet, setActiveSheet] = useState(null); // null | 'search' | 'games' | 'settings'
  const [confirmReset, setConfirmReset] = useState(null);
  const [completion, setCompletion] = useState(null);
  const completionDialog = useRef(null);
  useEffect(() => {
    const node = completionDialog.current;
    if (!node || !completion) return;
    node.showModal();
    return () => node.close();
  }, [completion]);
  const [scrollDimmed, setScrollDimmed] = useState(false);
  const siteProgress = useSiteProgress();

  // Sync external Ctrl+K open prop with 'search' sheet
  useEffect(() => {
    if (open) {
      setActiveSheet('search');
    } else if (activeSheet === 'search') {
      setActiveSheet(null);
    }
  }, [open]);

  const setSheet = (next) => {
    const resolved = activeSheet === next ? null : next;
    setActiveSheet(resolved);
    setConfirmReset(null);
    onOpenChange?.(resolved === 'search');
  };

  const closeAllSheets = () => {
    setActiveSheet(null);
    setConfirmReset(null);
    onOpenChange?.(false);
  };

  const curIdx = useMemo(
    () => SITE_ACTIVE_LESSONS.findIndex((l) => l.route === path),
    [path]
  );

  const trail = useMemo(() => findLessonTrail(path), [path]);
  const lessonActivities = useMemo(() => getLessonActivities(path), [path]);
  const isLesson = curIdx >= 0;
  const isTopicHub = path.startsWith('/konu/');
  const showDock = !focusMode && (isLesson || isTopicHub);

  const current = isLesson ? SITE_ACTIVE_LESSONS[curIdx] : null;
  const prevLesson = curIdx > 0 ? SITE_ACTIVE_LESSONS[curIdx - 1] : null;
  const nextLesson =
    curIdx >= 0 && curIdx < SITE_ACTIVE_LESSONS.length - 1
      ? SITE_ACTIVE_LESSONS[curIdx + 1]
      : null;

  useEffect(() => {
    setCompletion(null);
    setActiveSheet(null);
    setConfirmReset(null);
    setScrollDimmed(false);
  }, [path]);

  // Mobile Smart Scroll-Fade (Safari-style): dim to translucent glass on scroll down, wake on scroll up
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) return undefined;
    let lastY = window.scrollY || 0;
    const onScroll = () => {
      const y = window.scrollY || 0;
      if (y <= 28) {
        setScrollDimmed(false);
      } else if (y - lastY > 12) {
        setScrollDimmed(true);
      } else if (lastY - y > 8) {
        setScrollDimmed(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (activeSheet === 'search') {
      const section = SITE_SECTIONS.find(s => s.topics.some(t => t.hubRoute === path ||
        t.route === path || t.subtopics?.some(child => child.route === path)));
      const parent = section?.topics.find(t => t.hubRoute === path || t.subtopics?.some(child => child.route === path));
      setQuery('');
      setSectionId(section?.id || 1);
      setTopicId(parent?.id || null);
      const frame = requestAnimationFrame(() => {
        if (!window.matchMedia('(pointer: coarse)').matches) inputRef.current?.focus({ preventScroll: true });
        (listRef.current?.querySelector('[aria-current="page"]') ||
          listRef.current?.querySelector('[aria-expanded="true"]'))
          ?.scrollIntoView({ block: 'nearest' });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [activeSheet, path]);

  useEffect(() => {
    if (!activeSheet) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAllSheets();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSheet]);

  const results = useMemo(() => searchSections(SITE_SECTIONS, query), [query]);
  const firstResult = results[0]?.topics[0]?.lessons[0];
  const section = SITE_SECTIONS.find(s => s.id === sectionId);
  const label = item => de ? item.nameDe : item.nameTr;
  const title = item => de ? item.titleDe : item.titleTr;

  const go = (route) => {
    if (!route) return;
    sfx.playStar();
    setCompletion(null);
    closeAllSheets();
    onNavigate?.(route);
  };

  const isDone = siteProgress.lessons[path]?.status === 'done';
  const summary = getTrailProgress(trail, siteProgress);
  const firstMissing = summary.firstMissing;
  const last = trail?.isLastInTopic;
  const next = last && trail?.nextTopicRoute
    ? { route: trail.nextTopicRoute, nameTr: trail.nextTopicNameTr, nameDe: trail.nextTopicNameDe }
    : nextLesson;
  const nextName = next && (de ? next.nameDe : next.nameTr);
  const confirmLesson = () => {
    markLessonCompleted(path);
    sfx.playStar();
    setCompletion('saved');
  };

  if (!showDock && activeSheet !== 'search') return null;

  const lessonDoneCount = Object.values(siteProgress.lessons || {}).filter(
    (e) => e?.status === 'done'
  ).length;
  const lessonAnyCount = Object.keys(siteProgress.lessons || {}).length;
  const activityDoneCount = SITE_ACTIVITIES.filter(a => getActivityEntry(a.key, siteProgress).status === 'done').length;
  const activityAnyCount = Object.keys(siteProgress.activities || {}).length;
  const hasAnyProgress = lessonAnyCount > 0 || activityAnyCount > 0;

  return (
    <>
      {activeSheet && (
        <div
          className="sdi-backdrop"
          onClick={closeAllSheets}
          aria-hidden="true"
        />
      )}

      <div
        className={`sdi-wrap ${!showDock ? 'is-centered-palette' : ''}`}
        role="navigation"
        aria-label={de ? 'Schnellnavigation' : 'Hızlı gezinme'}
      >
        {/* 1. Quick-Search / Lesson Switcher Sheet */}
        {activeSheet === 'search' && (
          <div
            className="sdi-sheet sdi-catalog"
            role="dialog"
            aria-modal="true"
            aria-label={de ? 'Lektion wechseln' : 'Ders değiştir'}
          >
            <div className="sdi-search-row">
              <label className="site-search-field">
                <Search size={15} className="sdi-search-ic" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="search"
                  aria-label={de ? 'Lektion suchen' : 'Ders ara'}
                  className="sdi-search-input"
                  value={query}
                  onChange={e => {
                    setQuery(e.target.value);
                    listRef.current?.scrollTo(0, 0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing && firstResult) {
                      e.preventDefault();
                      go(firstResult.route);
                    }
                  }}
                  placeholder={
                    de
                      ? 'Teil, Thema oder Lektion suchen…'
                      : 'Bölüm, konu veya ders ara…'
                  }
                />
              </label>
              <button
                type="button"
                className="sdi-close-btn"
                onClick={closeAllSheets}
                aria-label={de ? 'Schließen' : 'Kapat'}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>

            {!query.trim() && (
              <div className="sdi-sections" role="group" aria-label={de ? 'Teile' : 'Bölümler'}>
                {SITE_MAIN_SECTIONS.map(s => (
                  <button type="button" key={s.id} aria-pressed={sectionId === s.id}
                    onClick={() => {
                      setSectionId(s.id);
                      setTopicId(null);
                      listRef.current?.scrollTo(0, 0);
                    }}>
                    <span>{de ? s.labelDe : s.labelTr}</span>{title(s)}
                  </button>
                ))}
              </div>
            )}
            <div className="sdi-list" ref={listRef}>
              {!query.trim() ? (
                <ol className="sdi-topics" aria-label={title(section)}>
                  {section.topics.map(topic => (
                    <TopicBranch key={topic.id} topic={topic} de={de} progress={siteProgress} path={path}
                      open={topicId === topic.id} onStart={item => go(item.route)}
                      onToggle={() => setTopicId(topicId === topic.id ? null : topic.id)} />
                  ))}
                </ol>
              ) : !firstResult ? (
                <div className="sdi-empty" role="status">
                  {de ? 'Keine Lektion gefunden.' : 'Eşleşen ders bulunamadı.'}
                </div>
              ) : results.map(group => (
                <div key={group.section.id} className="sdi-matches">
                  <h3>{title(group.section)}</h3>
                  {group.topics.map(({ topic, lessons }) => (
                    <div key={topic.id}>
                      {topic.subtopics?.length > 0 && <h4>{label(topic)}</h4>}
                      {lessons.map(item => (
                        <button key={item.route} type="button" className="sdi-item"
                          aria-current={item.route === path ? 'page' : undefined}
                          onClick={() => go(item.route)}>
                          {siteProgress.lessons[item.route]?.status === 'done'
                            ? <Check size={16}/> : <ChevronRight size={16}/>}
                          {label(item)}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Lesson Activities ("Pekiştir") Sheet */}
        {activeSheet === 'games' && lessonActivities.length > 0 && (
          <div
            className="sdi-sheet sdi-games-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={de ? 'Passende Aktivitäten' : 'Bu dersi pekiştiren oyunlar'}
          >
            <div className="sdi-sheet-head">
              <span className="sdi-sheet-title">
                <Gamepad2 size={15} aria-hidden="true" />
                <span>{de ? 'Mit Spielen festigen' : 'Bu Dersi Pekiştir'}</span>
              </span>
              <button
                type="button"
                className="sdi-close-btn"
                onClick={closeAllSheets}
                aria-label={de ? 'Schließen' : 'Kapat'}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
            <div className="sdi-games-list">
              {lessonActivities.map((act) => {
                const entry = getActivityEntry(act.key, siteProgress, lessonActivityDefaults(path).dua);
                const isDone = entry.status === 'done';
                return (
                  <button
                    key={act.key}
                    type="button"
                    className={`sdi-game-row ${isDone ? 'is-done' : ''}`}
                    onClick={() => go(act.route)}
                  >
                    <span className="sdi-game-info">
                      <strong>{de ? act.de : act.tr}{act.id === 'trace' && (lessonActivityDefaults(path).stage === 2
                        ? (de ? ' · Gemischt' : ' · Karışık') : (de ? ' · Geordnet' : ' · Sıralı'))}</strong>
                      <small>{act.hint?.[lang] || ''}</small>
                    </span>
                    <span className={`sdi-game-badge ${isDone ? 'is-done' : ''}`}>
                      {isDone ? (
                        <>
                          <Check size={12} strokeWidth={3} aria-hidden="true" />
                          <span>{de ? 'Erledigt' : 'Tamamlandı'}</span>
                        </>
                      ) : (
                        <>
                          <Play size={11} fill="currentColor" aria-hidden="true" />
                          <span>{de ? 'Spielen' : 'Oyna'}</span>
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Unified Settings Sheet (Language + Themes + Sounds + Progress Reset + Feedback) */}
        {activeSheet === 'settings' && (
          <div
            className="sdi-sheet sdi-settings-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={de ? 'Einstellungen' : 'Ayarlar'}
          >
            <div className="sdi-sheet-head">
              <span className="sdi-sheet-title">
                <Settings size={15} aria-hidden="true" />
                <span>{de ? 'Einstellungen' : 'Ayarlar'}</span>
              </span>
              <button
                type="button"
                className="sdi-close-btn"
                onClick={closeAllSheets}
                aria-label={de ? 'Schließen' : 'Kapat'}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="sdi-set-body">
              {onLangChange && (
                <div className="sdi-set-row">
                  <span className="sdi-set-lbl">{de ? 'Sprache' : 'Dil Seçimi'}</span>
                  <div className="sdi-lang-seg" role="group" aria-label={de ? 'Sprache' : 'Dil'}>
                    <button
                      type="button"
                      className={`sdi-lang-btn ${!de ? 'is-active' : ''}`}
                      onClick={() => onLangChange('tr')}
                    >
                      <FlagTR circle size={15} />
                      <span>Türkçe</span>
                    </button>
                    <button
                      type="button"
                      className={`sdi-lang-btn ${de ? 'is-active' : ''}`}
                      onClick={() => onLangChange('de')}
                    >
                      <FlagDE circle size={15} />
                      <span>Deutsch</span>
                    </button>
                  </div>
                </div>
              )}

              {onThemeChange && (
                <div className="sdi-set-block">
                  <span className="sdi-set-lbl">{de ? 'Farbthema' : 'Tema Rengi'}</span>
                  <div className="sdi-theme-grid">
                    {THEMES.map((t) => {
                      const active = theme === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={`sdi-theme-chip ${active ? 'is-active' : ''}`}
                          aria-pressed={active}
                          onClick={() => onThemeChange(t.id)}
                        >
                          <span className="sdi-swatch" style={{ background: t.swatch }} aria-hidden="true" />
                          <span>{de ? t.de : t.tr}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {onEffectsChange && (
                <button
                  type="button"
                  className="sdi-set-action"
                  onClick={() => {
                    const next = !effects;
                    sfx.enabled = next;
                    onEffectsChange(next);
                  }}
                >
                  <span className="sdi-set-action-left">
                    {effects ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
                    <span>{de ? 'Klick- & Spielklänge' : 'Etkileşim Sesleri'}</span>
                  </span>
                  <span className={`sdi-pill-tag ${effects ? 'is-on' : ''}`}>
                    {effects ? (de ? 'An' : 'Açık') : (de ? 'Aus' : 'Kapalı')}
                  </span>
                </button>
              )}

              <div className="sdi-set-block">
                <div className="sdi-prog-head">
                  <span className="sdi-set-lbl">{de ? 'Fortschritt' : 'İlerleme & Sıfırlama'}</span>
                  <span className="sdi-prog-counts">
                    {de ? 'Lektionen' : 'Ders'}: <strong>{lessonDoneCount}</strong> · {de ? 'Spiele' : 'Oyun'}: <strong>{activityDoneCount}</strong>
                  </span>
                </div>
                {confirmReset ? (
                  <div className="sdi-confirm-box" role="alert">
                    <span>
                      {confirmReset === 'lessons'
                        ? (de ? 'Lektionsfortschritt löschen?' : 'Ders ilerlemesi sıfırlansın mı?')
                        : confirmReset === 'activities'
                          ? (de ? 'Aktivitätsfortschritt löschen?' : 'Etkinlik ilerlemesi sıfırlansın mı?')
                          : (de ? 'Gesamten Fortschritt löschen?' : 'Tüm ilerleme sıfırlansın mı?')}
                    </span>
                    <div className="sdi-confirm-btns">
                      <button type="button" className="sdi-mini-btn" onClick={() => setConfirmReset(null)}>
                        {de ? 'Abbrechen' : 'İptal'}
                      </button>
                      <button
                        type="button"
                        className="sdi-mini-btn is-danger"
                        onClick={() => {
                          if (confirmReset === 'lessons') resetLessonProgress();
                          else if (confirmReset === 'activities') resetActivityProgress();
                          else resetAllSiteProgress();
                          setConfirmReset(null);
                          sfx.playStar();
                        }}
                      >
                        {de ? 'Ja, löschen' : 'Evet, Sıfırla'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="sdi-reset-row">
                    <button
                      type="button"
                      className="sdi-mini-btn"
                      disabled={lessonAnyCount === 0}
                      onClick={() => setConfirmReset('lessons')}
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      <span>{de ? 'Lektionen' : 'Dersler'}</span>
                    </button>
                    <button
                      type="button"
                      className="sdi-mini-btn"
                      disabled={activityAnyCount === 0}
                      onClick={() => setConfirmReset('activities')}
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      <span>{de ? 'Spiele' : 'Oyunlar'}</span>
                    </button>
                    <button
                      type="button"
                      className="sdi-mini-btn is-danger-outline"
                      disabled={!hasAnyProgress}
                      onClick={() => setConfirmReset('all')}
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      <span>{de ? 'Alles' : 'Tümü'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="sdi-quick-links">
                <button
                  type="button"
                  className="sdi-set-action"
                  onClick={() => {
                    closeAllSheets();
                    openSiteFeedback();
                  }}
                >
                  <span className="sdi-set-action-left">
                    <MessageSquarePlus size={15} aria-hidden="true" />
                    <span>{de ? 'Feedback & Fehler melden' : 'Görüş & Hata Bildir'}</span>
                  </span>
                </button>
                {onOpenShortcuts && (
                  <button
                    type="button"
                    className="sdi-set-action"
                    onClick={() => {
                      closeAllSheets();
                      onOpenShortcuts();
                    }}
                  >
                    <span className="sdi-set-action-left">
                      <Keyboard size={15} aria-hidden="true" />
                      <span>{de ? 'Tastenkürzel (?)' : 'Klavye Kısayolları (?)'}</span>
                    </span>
                  </button>
                )}
                {ebookHref && (
                  <a
                    href={ebookHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sdi-set-action"
                    onClick={closeAllSheets}
                  >
                    <span className="sdi-set-action-left">
                      <BookOpen size={15} aria-hidden="true" />
                      <span>{de ? 'E-Buch-Ansicht' : 'E-Kitap Sürümü'}</span>
                    </span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Apple Liquid Glass Morphing Pill */}
        {showDock && (
          <div
            className={`sdi-pill ${scrollDimmed && !activeSheet ? 'is-scroll-dimmed' : ''}`}
            onTouchStart={() => setScrollDimmed(false)}
          >
            <button
              type="button"
              className="sdi-btn"
              onClick={() => go('/')}
              aria-label={de ? 'Startseite (H)' : 'Anasayfa (H)'}
              title={de ? 'Startseite (H)' : 'Anasayfa (H)'}
            >
              <Home size={15} aria-hidden="true" />
            </button>

            {isLesson && (
              <button
                type="button"
                className="sdi-btn"
                disabled={!prevLesson}
                onClick={() => go(prevLesson?.route)}
                aria-label={
                  prevLesson
                    ? de
                      ? `Vorherige: ${prevLesson.nameDe}`
                      : `Önceki: ${prevLesson.nameTr}`
                    : de
                      ? 'Erste Lektion'
                      : 'İlk ders'
                }
                title={
                  prevLesson
                    ? de
                      ? `Vorherige: ${prevLesson.nameDe}`
                      : `Önceki: ${prevLesson.nameTr}`
                    : ''
                }
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              className={`sdi-center ${activeSheet === 'search' ? 'is-open' : ''}`}
              aria-label={isLesson ? (de ? 'Lektion wechseln · ' + current.nameDe : 'Ders değiştir · ' + current.nameTr) : (de ? 'Lektion suchen' : 'Ders ara')}
              aria-expanded={activeSheet === 'search'}
              onClick={() => setSheet('search')}
              title={de ? 'Alle Lektionen (Ctrl+K)' : 'Tüm Dersler (Ctrl+K)'}
            >
              <span className="sdi-center-main">
                {isLesson ? (
                  <>
                    <span className="sdi-counter">
                      <span className="sdi-step-prefix">{de ? 'Lektion' : 'Ders'} </span>{trail?.siblings?.length
                        ? trail.siblingIndex + 1
                        : curIdx + 1}
                    </span>
                    <span className="sdi-current-name">
                      {de ? current.nameDe : current.nameTr}
                    </span>
                  </>
                ) : (
                  <>
                    <Search size={13} aria-hidden="true" />
                    <span className="sdi-current-name">
                      {de ? 'Lektion suchen' : 'Ders Ara'}
                    </span>
                  </>
                )}
              </span>
              <span className="sdi-chevron-ring" aria-hidden="true">
                <ChevronUp size={13} strokeWidth={2.6} />
              </span>
            </button>

            {isLesson && (
              <button
                type="button"
                className="sdi-btn sdi-next"
                disabled={!next}
                onClick={() => go(next?.route)}
                aria-label={next ? (de ? 'Weiter zu ' : last ? 'Sonraki konu · ' : 'Sonraki ders · ') + nextName : (de ? 'Ende' : 'Son ders')}
                title={nextName || ''}
              >
                <span className="sdi-action-label">{last ? (de ? 'Weiter' : 'Sonraki konu') : (de ? 'Weiter' : 'Sonraki ders')}</span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            )}
            {isLesson && (
              <button type="button" className="sdi-btn sdi-confirm"
                onClick={() => { closeAllSheets(); setCompletion(isDone ? 'saved' : 'confirm'); }}
                aria-label={isDone ? (de ? 'Erledigt · Fortschritt' : 'Tamamlandı · İlerlemeyi gör') : (de ? 'Lektion abschließen' : 'Dersi tamamla')}
                title={isDone ? (de ? 'Fortschritt' : 'İlerlemeyi gör') : (de ? 'Lektion abschließen' : 'Dersi tamamla')}>
                <Check size={16} aria-hidden="true" />
                <span>{isDone ? (de ? 'Erledigt' : 'Bitti') : (de ? 'Fertig' : 'Tamamla')}</span>
              </button>
            )}

            <span className="sdi-divider" aria-hidden="true" />

            {lessonActivities.length > 0 && (
              <button
                type="button"
                className={`sdi-btn sdi-game-btn ${activeSheet === 'games' ? 'is-active' : ''}`}
                aria-expanded={activeSheet === 'games'}
                aria-label={(de ? 'Üben' : 'Pekiştir') + ' · ' + lessonActivities.length}
                onClick={() => setSheet('games')}
                title={de ? 'Passende Aktivitäten' : 'Bu dersi pekiştiren oyunlar'}
              >
                <Gamepad2 size={15} aria-hidden="true" />
                <span className="sdi-action-label">{de ? 'Üben' : 'Pekiştir'}</span><span className="sdi-game-count">{lessonActivities.length}</span>
              </button>
            )}

            <button
              type="button"
              className={`sdi-btn ${activeSheet === 'settings' ? 'is-active' : ''}`}
              aria-expanded={activeSheet === 'settings'}
              onClick={() => setSheet('settings')}
              aria-label={de ? 'Einstellungen & Sprache' : 'Ayarlar ve Dil'}
              title={de ? 'Einstellungen & Sprache' : 'Ayarlar ve Dil'}
            >
              <Settings size={15} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {completion && isLesson && (
        <dialog ref={completionDialog} className="sdi-cel-card sdi-progress-dialog"
          aria-labelledby="sdi-progress-title" onCancel={() => setCompletion(null)}>
          <div className="sdi-cel-icon" aria-hidden="true">
            {summary.complete ? <Sparkles size={28} /> : <BookOpen size={24} />}
          </div>
          <h3 id="sdi-progress-title">
            {completion === 'confirm' ? (de ? 'Lektion abschließen?' : 'Bu dersi bitirdin mi?')
              : summary.complete ? (de ? 'Geschafft! ' + trail.parentLabelDe : 'Tebrikler! ' + trail.parentLabelTr + ' tamamlandı.')
              : (de ? 'Lektion abgeschlossen' : 'Ders tamamlandı')}
          </h3>
          <p>{de ? current.nameDe : current.nameTr}</p>
          <p>{summary.done} / {summary.total} {de ? 'abgeschlossen' : 'tamamlandı'}</p>
          <div className="sdi-cel-actions">
            {completion === 'confirm' ? (
              <button type="button" className="sdi-cel-btn is-primary" onClick={confirmLesson}>
                {de ? 'Ja, abgeschlossen' : 'Evet, tamamladım'}
              </button>
            ) : <>
              {firstMissing && (
                <button type="button" className="sdi-cel-btn is-primary" onClick={() => go(firstMissing.hubRoute || firstMissing.route)}>
                  {de ? 'Weiter üben · ' + firstMissing.nameDe : 'Eksik derse git · ' + firstMissing.nameTr} →
                </button>
              )}
              {summary.complete && trail.nextTopicRoute && (
                <button type="button" className="sdi-cel-btn is-primary" onClick={() => go(trail.nextTopicRoute)}>
                  {de ? 'Weiter · ' + trail.nextTopicNameDe : 'Sıradaki · ' + trail.nextTopicNameTr} →
                </button>
              )}
              {trail?.parentRoute && (
                <button type="button" className="sdi-cel-btn" onClick={() => go(trail.parentRoute)}>
                  {de ? 'Zur Übersicht' : trail.scope === 'section' ? 'Bölüme dön' : 'Konuya dön'}
                </button>
              )}
            </>}
            <button type="button" className="sdi-cel-btn" onClick={() => setCompletion(null)}>
              {de ? 'In der Lektion bleiben' : 'Derste kal'}
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
