import ThemePicker from '../common/ThemePicker';
import { assetUrl } from '../../utils/urls';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronLeft, ChevronRight, PanelLeft, ZoomIn, ZoomOut, Bookmark, Maximize2, Minimize2, SlidersHorizontal, X, Columns2, File, Focus, Eye, Sun, Moon, Coffee, Volume2, VolumeX, BookOpen, CircleHelp, Sparkles, Gamepad2, Trophy, Star, Home } from 'lucide-react';
import { ARABIC_LETTERS, SECTIONS_DATA } from '../../data/curriculumData';
import { playAudioFile, stopCurrentAudio, setGlobalPlaybackSpeed, subscribeAudio, getAudioSnapshot, sfx } from '../../utils/audioPlayer';
import { READER_DEFAULTS } from '../../utils/readerTools';
import { isQuickLetterAudio } from '../../utils/readerMedia';
import ActivityDrawer from './ActivityDrawer';
import ReaderDialog from './ReaderDialog';
import ReaderWelcome from './ReaderWelcome';
import GardenHub from './GardenHub';
import Page14ActivityLaunchers, { Page15ActivityLaunchers, Page53ActivityLaunchers, PageHomeOnlyLauncher } from './PageBalloonLauncher';
import SquirrelWorkshop from './SquirrelWorkshop';
import Page15QuizWorkshop from './Page15QuizWorkshop';
import KunutWorkshop from './KunutWorkshop';
import Page14LiveLesson from './Page14LiveLesson';
import ElifbaMark from '../common/ElifbaMark';
import { activitiesForPage, finishActivity } from '../../data/bookActivities';
import PaperCurl from './PaperCurl';
import ReaderGuide from './ReaderGuide';
import ReaderSidebar from './ReaderSidebar';
import BookHotspot from './BookHotspot';
import { FlagTR, FlagDE } from '../common/CountryFlags';
import '../../styles/reader.css';
import '../../styles/book-activities.css';
import '../../styles/page15-quiz.css';
import '../../styles/garden-theme.css';
import '../../styles/liquid-glass.css';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const ASPECT = 561.26 / 788.03;
function Control({ label, children, ...props }) {
  return <button type="button" className="reader-control" aria-label={label} data-tip={label} {...props}>{children}</button>;
}

export default function BookReader({ pagesData, currentPage = 6, onPageChange, onOpenVideo, lang = 'tr', reader = { bookmarks: [], notes: {}, preferences: READER_DEFAULTS }, onReaderChange = () => {}, onLangChange, effects=true, onEffectsChange }) {
  const de = lang === 'de', total = pagesData.length, page = pagesData[currentPage - 1];
  const preferences = { ...READER_DEFAULTS, ...reader.preferences };
  const [guide, setGuide] = useState(false), [zoom, setZoom] = useState(1), [pageWidth, setPageWidth] = useState(440), [wide, setWide] = useState(innerWidth >= 1000);
  const [compactStage, setCompactStage] = useState(innerWidth < 800);
  const [activitiesOpen,setActivitiesOpen]=useState(false);
  const [activitiesSession, setActivitiesSession] = useState(null);
  const [activitiesPage, setActivitiesPage] = useState(null);
  const [squirrelGameOpen, setSquirrelGameOpen] = useState(false);
  const [quiz15Open, setQuiz15Open] = useState(false);
  const [kunut53Mode, setKunut53Mode] = useState(null);
  const [page14LiveMode, setPage14LiveMode] = useState(true);
  const [gardenOpen, setGardenOpen] = useState(true);
  const pendingLaunchRef = useRef(null);
  const activitiesTrigger=useRef(null);
  const [shimmerActive, setShimmerActive] = useState(false);
  const shimmerTimer = useRef(null);
  const [turn, setTurn] = useState(null), [failed, setFailed] = useState({}), [imageVersion, setImageVersion] = useState(0);
  const [panel, setPanel] = useState(false), [tab, setTab] = useState('contents'), [settings, setSettings] = useState(false), [focus, setFocus] = useState(false), [fullscreen, setFullscreen] = useState(false);
  const [draft, setDraft] = useState(String(currentPage)), [fullscreenError, setFullscreenError] = useState('');
  const viewportRef = useRef(null), pageRef = useRef(null), gesture = useRef(null), pointers = useRef(new Map()), pinch = useRef(null), settingsRef = useRef(null), settingsTrigger = useRef(null), panelTrigger = useRef(null);
  const zoomRef = useRef(1), zoomAnchor = useRef(null), turning = useRef(false);
  const audio = useSyncExternalStore(subscribeAudio, getAudioSnapshot);
  const floatingAudio = audio.status !== 'idle' && audio.presentation !== 'activity' && (audio.presentation !== 'quiet' || audio.status === 'error');
  const spread = preferences.spread && wide && currentPage < total, step = preferences.spread && wide ? 2 : 1;
  const visible = spread && currentPage < total ? [page, pagesData[currentPage]] : [page];
  const hasPage14Launchers = true;
  const activityPages=visible.filter(p=>activitiesForPage(p.page_number).length).map(p=>p.page_number);
  const hasActivities=preferences.activitiesEnabled===true&&activityPages.length>0;
  const completedStars = reader.activityProgress?.completed?.length || 0;
  const totalBookPages = Math.max(1, total - 5);
  const readingPct = Math.max(0, Math.min(100, Math.round(((currentPage - 5) / totalBookPages) * 100)));
  const orderedTopics = SECTIONS_DATA.flatMap(s => s.topics).sort((a, b) => a.page - b.page);
  const currentTopic = orderedTopics.filter(t => t.page <= currentPage).at(-1);
  const currentTopicLabel = currentTopic ? (de ? currentTopic.nameDe : currentTopic.nameTr) : (de ? 'Kur’an Öğreniyorum' : 'Kur’an Öğreniyorum');
  const closeActivities=()=>{stopCurrentAudio();setActivitiesOpen(false);setActivitiesSession(null);setActivitiesPage(null);};
  const openGameNow = (targetPage, gameId) => {
    stopCurrentAudio();
    setPanel(false);
    setSettings(false);
    setGardenOpen(false);
    if (gameId === 'squirrel') {
      setSquirrelGameOpen(true);
    } else if (gameId === 'quiz') {
      setQuiz15Open(true);
    } else if (gameId === 'kunut_ladder') {
      setKunut53Mode('ladder');
    } else if (gameId === 'kunut_train') {
      setKunut53Mode('train');
    } else if (gameId === 'kunut_eraser') {
      setKunut53Mode('eraser');
    } else {
      setActivitiesSession(gameId);
      setActivitiesPage(targetPage);
      setActivitiesOpen(true);
    }
  };
  const launchGameFromHub = (targetPage, gameId) => {
    setGardenOpen(false);
    if (preferences.activitiesEnabled !== true) {
      updatePreferences({ activitiesEnabled: true });
    }
    if (targetPage === currentPage) {
      openGameNow(targetPage, gameId);
    } else {
      pendingLaunchRef.current = { page: targetPage, gameId };
      onPageChange(targetPage);
    }
  };
  useEffect(()=>{
    const pending = pendingLaunchRef.current;
    if (pending && pending.page === currentPage) {
      pendingLaunchRef.current = null;
      openGameNow(pending.page, pending.gameId);
      return;
    }
    setActivitiesOpen(false);
    setSquirrelGameOpen(false);
    setQuiz15Open(false);
    setKunut53Mode(null);
    stopCurrentAudio();
  },[currentPage,preferences.activitiesEnabled,spread]);
  useEffect(() => {
    if (hasActivities) {
      setShimmerActive(true);
      if (shimmerTimer.current) clearTimeout(shimmerTimer.current);
      shimmerTimer.current = setTimeout(() => {
        setShimmerActive(false);
      }, 3600);
    } else {
      setShimmerActive(false);
      if (shimmerTimer.current) clearTimeout(shimmerTimer.current);
    }
    return () => {
      if (shimmerTimer.current) clearTimeout(shimmerTimer.current);
    };
  }, [currentPage, hasActivities]);
  const updatePreferences = patch => onReaderChange({ preferences: { ...preferences, ...patch } });
  const toggleBookmark = useCallback(() => onReaderChange({ bookmarks: reader.bookmarks.includes(currentPage) ? reader.bookmarks.filter(n => n !== currentPage) : [...reader.bookmarks, currentPage] }), [currentPage, reader.bookmarks, onReaderChange]);
  const closePanel = () => { setPanel(false); panelTrigger.current?.focus(); };
  const togglePanel = () => { setFocus(false); setSettings(false); setPanel(v => !v); };

  const go = useCallback(n => {
    const target = clamp(n, 6, total);
    if (!Number.isInteger(target) || target === currentPage || turning.current) return;
    stopCurrentAudio();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onPageChange(target); return; }
    turning.current = true;
    const direction = target > currentPage ? 'next' : 'previous';
    setTurn({ from: visible, to: spread ? [pagesData[target - 1], pagesData[target] || null] : [pagesData[target - 1]], target, direction, start: currentPage });
  }, [currentPage, total, visible, spread, pagesData, onPageChange]);

  const completeTurn = () => {
    if (!turning.current || !turn) return;
    onPageChange(turn.target); setTurn(null); turning.current = false;
  };
  useEffect(() => {
    setDraft(String(currentPage)); setFailed({});
    for (const p of [pagesData[currentPage - 2], pagesData[currentPage], pagesData[currentPage + 1]]) if (p && p.page_number >= 6) { const image = new Image(); image.src = assetUrl(p.image); }
    if (turn && currentPage !== turn.start) { setTurn(null); turning.current = false; }
  }, [currentPage, pagesData]);
  useEffect(() => { setGlobalPlaybackSpeed(preferences.speed); }, [preferences.speed]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const resize = () => {
      setWide(innerWidth >= 1000);
      const count = preferences.spread && innerWidth >= 1000 ? 2 : 1;
      setCompactStage(viewport.clientWidth < 800);
      const sideSpace = viewport.clientWidth < 600 ? 32 : (hasPage14Launchers ? 160 : 128);
      setPageWidth(Math.max(100, Math.min(900, (viewport.clientWidth - sideSpace) / count, (viewport.clientHeight - 206 - (hasActivities ? 64 : 0)) * ASPECT)));
    };
    const observer = new ResizeObserver(resize); observer.observe(viewport); resize();
    window.addEventListener('resize', resize);
    return () => { observer.disconnect(); window.removeEventListener('resize', resize); };
  }, [preferences.spread, hasActivities, hasPage14Launchers]);

  const changeZoom = useCallback((next, x, y) => {
    if (turning.current || !pageRef.current) return;
    const rect = pageRef.current.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    zoomAnchor.current = { x, y, fx: (x - rect.left) / rect.width, fy: (y - rect.top) / rect.height };
    zoomRef.current = clamp(next, 0.5, 3); setZoom(zoomRef.current);
  }, []);
  const zoomCenter = next => {
    if (!viewportRef.current) return;
    const r = viewportRef.current.getBoundingClientRect();
    changeZoom(next, r.left + r.width / 2, r.top + r.height / 2);
  };
  const fitWidth = () => {
    if (!viewportRef.current || !pageWidth || !visible.length) return;
    zoomCenter(clamp((viewportRef.current.clientWidth - 48) / (pageWidth * visible.length), 0.5, 3));
  };
  useLayoutEffect(() => {
    const anchor = zoomAnchor.current;
    if (!anchor || !pageRef.current || !viewportRef.current) {
      zoomAnchor.current = null;
      return;
    }
    const rect = pageRef.current.getBoundingClientRect(), viewport = viewportRef.current;
    const dx = rect.left + rect.width * anchor.fx - anchor.x;
    const dy = rect.top + rect.height * anchor.fy - anchor.y;
    if (Number.isFinite(dx)) viewport.scrollLeft += dx;
    if (Number.isFinite(dy)) viewport.scrollTop += dy;
    zoomAnchor.current = null;
  }, [zoom]);
  useEffect(() => {
    const viewport = viewportRef.current;
    const wheel = e => {
      if (e.target?.closest?.('.p14-live-shell')) return;
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewport.clientHeight : 1);
      changeZoom(zoomRef.current * Math.exp(-clamp(delta, -160, 160) * 0.0025), e.clientX, e.clientY);
    };
    viewport.addEventListener('wheel', wheel, { passive: false });
    return () => viewport.removeEventListener('wheel', wheel);
  }, [changeZoom]);
  const toggleFullscreen = async () => {
    setFullscreenError('');
    try { if (document.fullscreenElement) await document.exitFullscreen(); else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); else throw Error('unavailable'); }
    catch { setFullscreenError(de ? 'Vollbild ist in diesem Browser nicht verfügbar.' : 'Bu tarayıcıda tam ekran açılamadı.'); }
  };
  useEffect(() => {
    const changed = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', changed); return () => document.removeEventListener('fullscreenchange', changed);
  }, []);
  useEffect(() => {
    if (!settings) return;
    settingsRef.current?.querySelector('button')?.focus();
    const outside = e => { if (!settingsRef.current?.contains(e.target) && !settingsTrigger.current?.contains(e.target)) setSettings(false); };
    document.addEventListener('pointerdown', outside); return () => document.removeEventListener('pointerdown', outside);
  }, [settings]);
  useEffect(() => {
    const keyboard = e => {
      if(document.querySelector('[aria-modal="true"]'))return;
      if (e.key === 'Escape') { setSettings(false); setPanel(false); setFocus(false); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select,[role="dialog"]') || document.querySelector('[aria-modal="true"]')) return;
      if (['ArrowRight', 'PageDown', 'ArrowLeft', 'PageUp', 'Home', 'End'].includes(e.key)) {
        if (e.target.closest('[role="tablist"]')) return;
        e.preventDefault(); go(e.key === 'Home' ? 6 : e.key === 'End' ? total : currentPage + (['ArrowRight', 'PageDown'].includes(e.key) ? step : -step));
      }
      if (['+', '=', '-', '0'].includes(e.key)) { e.preventDefault(); zoomCenter(e.key === '0' ? 1 : zoomRef.current + (e.key === '-' ? -0.15 : 0.15)); }
      if (e.key.toLowerCase() === 'b') { e.preventDefault(); toggleBookmark(); }
      if (e.key.toLowerCase() === 'f') { e.preventDefault(); toggleFullscreen(); }
    };
    window.addEventListener('keydown', keyboard); return () => window.removeEventListener('keydown', keyboard);
  });
  const commitPage = () => { const n = Number(draft); if (Number.isInteger(n) && n >= 6 && n <= total) go(n); else setDraft(String(currentPage)); };

  const titleFor = (h, p, i) => {
    if (h.type === 'goto_page') return `${de ? 'Gehe zu Seite' : 'Şu sayfaya git:'} ${h.target_page}`;
    if (h.type === 'video') return `${de ? 'Video ansehen' : 'Videoyu izle'}: ${h.caption || p.page_number}`;
    const letter = p.page_number === 14 ? ARABIC_LETTERS.find(l => h.audio_path === l.audio) : null;
    if (letter) return `${de ? letter.nameDe : letter.nameTr} · ${de ? 'Aussprache anhören' : 'sesini dinle'}`;
    const purpose = h.audio_path?.includes('/turkish/') ? 'Türkçe' : h.audio_path?.includes('/german/') ? 'Deutsch' : (de ? 'Arabische Aufnahme' : 'Arapça okunuş');
    return `${purpose} · ${de ? 'Seite' : 'sayfa'} ${p.page_number}, ${de ? 'Beispiel' : 'örnek'} ${i + 1}`;
  };
  const playSpot = (h, p, i) => {
    if (h.type === 'goto_page') go(h.target_page);
    else if (h.type === 'video') {
      const audios = (p.hotspots || []).filter(s => s.type === 'audio');
      const nextVideo = (p.hotspots || []).filter(s => s.type === 'video' && s.bounds.y > h.bounds.y).sort((a,b)=>a.bounds.y-b.bounds.y)[0];
      const relatedAudios = audios.filter(a => a.bounds.y >= h.bounds.y && (!nextVideo || a.bounds.y < nextVideo.bounds.y));
      const audioTr = relatedAudios.find(a => a.audio_path?.includes('/turkish/'))?.audio_path;
      const audioDe = relatedAudios.find(a => a.audio_path?.includes('/german/'))?.audio_path;
      onOpenVideo({ file: h.video_path, caption: h.caption, pageNumber: p.page_number, audioTr, audioDe });
    }
    else playAudioFile(h.audio_path, { label: titleFor(h, p, i), speed: preferences.speed, presentation: isQuickLetterAudio(h, p.page_number) ? 'quiet' : 'reader', anchor: { page: p.page_number, bounds: h.bounds } });
  };
  const pointerDown = e => {
    if ((e.pointerType === 'mouse' && e.button !== 0) || turning.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      if (!pageRef.current) return;
      const [p1, p2] = [...pointers.current.values()];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const midX = (p1.x + p2.x) / 2, midY = (p1.y + p2.y) / 2;
      const rect = pageRef.current.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      pinch.current = {
        dist: Math.max(20, dist),
        zoom: zoomRef.current,
        fx: (midX - rect.left) / rect.width,
        fy: (midY - rect.top) / rect.height,
      };
      if (gesture.current) { gesture.current.moved = true; gesture.current.pinched = true; }
      return;
    }
    if (pointers.current.size === 1 && viewportRef.current) {
      gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, left: viewportRef.current.scrollLeft, top: viewportRef.current.scrollTop, moved: false, pinched: false };
    }
  };
  const pointerMove = e => {
    if (pointers.current.has(e.pointerId)) {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (pointers.current.size >= 2 && pinch.current) {
      const [p1, p2] = [...pointers.current.values()];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const midX = (p1.x + p2.x) / 2, midY = (p1.y + p2.y) / 2;
      const next = clamp(pinch.current.zoom * (dist / pinch.current.dist), 0.5, 3);
      zoomAnchor.current = { x: midX, y: midY, fx: pinch.current.fx, fy: pinch.current.fy };
      if (Math.abs(next - zoomRef.current) > 0.001) {
        zoomRef.current = next;
        setZoom(next);
      } else if (pageRef.current && viewportRef.current) {
        const rect = pageRef.current.getBoundingClientRect(), viewport = viewportRef.current;
        const dx = rect.left + rect.width * pinch.current.fx - midX;
        const dy = rect.top + rect.height * pinch.current.fy - midY;
        if (Number.isFinite(dx)) viewport.scrollLeft += dx;
        if (Number.isFinite(dy)) viewport.scrollTop += dy;
        zoomAnchor.current = null;
      }
      return;
    }
    const g = gesture.current; if (!g || g.id !== e.pointerId || g.pinched) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (Math.hypot(dx, dy) > 16) {
      g.moved = true;
      try {
        if (!e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore stale pointer capture errors on touch devices
      }
      if (zoomRef.current > 1 && viewportRef.current) {
        viewportRef.current.scrollLeft = g.left - dx;
        viewportRef.current.scrollTop = g.top - dy;
      }
    }
  };
  const pointerUp = (e, cancelled = false) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 1 && viewportRef.current) {
      const [remId, remPos] = [...pointers.current.entries()][0];
      gesture.current = { id: remId, x: remPos.x, y: remPos.y, left: viewportRef.current.scrollLeft, top: viewportRef.current.scrollTop, moved: true, pinched: true };
      return;
    }
    const g = gesture.current; if (!g) return;
    if (!cancelled && g.id === e.pointerId && g.moved && !g.pinched && zoomRef.current <= 1 && Math.abs(e.clientX - g.x) > 50 && Math.abs(e.clientX - g.x) > Math.abs(e.clientY - g.y) * 1.4) go(currentPage + (e.clientX < g.x ? step : -step));
    window.setTimeout(() => { if (gesture.current === g) gesture.current = null; }, 0);
  };
  const saved = reader.bookmarks.includes(currentPage);
  const isLivePage14 = currentPage === 14 && !spread && page14LiveMode;
  return <section className={`book-reader reader-theme-${preferences.theme} ${panel ? 'has-panel' : ''} ${focus ? 'reader-focus' : ''} ${activitiesOpen&&hasActivities?'has-activity-drawer':''} ${isLivePage14 ? 'is-live-lesson' : ''}`} aria-label={de ? 'Interaktives E-Book' : 'İnteraktif e-Kitap'}>
    {guide&&<ReaderGuide onClose={()=>setGuide(false)} lang={lang}/>}
    <h1 className="sr-only">{de ? 'Interaktives E-Book' : 'İnteraktif e-Kitap'}</h1>
    {panel && <><button className="reader-panel-scrim" onClick={closePanel} aria-label={de ? 'Navigation schließen' : 'Paneli kapat'} /><ReaderSidebar tab={tab} setTab={setTab} pages={pagesData.slice(5)} currentPage={currentPage} reader={reader} onReaderChange={onReaderChange} go={go} close={closePanel} lang={lang} /></>}
    <div className={`reader-stage ${hasActivities ? 'has-activities' : ''} ${floatingAudio ? 'has-floating-audio' : ''}`} onPointerMove={e => { const rect = e.currentTarget.getBoundingClientRect(); if (rect.width > 0) e.currentTarget.style.setProperty('--glass-light-x', `${(e.clientX - rect.left) / rect.width * 100}%`); }}>
      {!isLivePage14 && (
      <>
      <div className="reader-top-left">
        <button className="reader-home reader-glass" onClick={() => { stopCurrentAudio(); setPanel(false); setSettings(false); setGardenOpen(true); }} aria-label={de ? 'Startseite und Lernreise öffnen' : 'Elif-Ba Bahçesi ana ekranını aç'}>
          <ElifbaMark className="reader-home-mark" />
          <span>{de ? 'Elif-Ba' : 'Elif-Ba Bahçesi'}</span>
        </button>
        <button className="reader-chapter-pill reader-glass" onClick={togglePanel} aria-label={de ? 'Buchinhalt öffnen' : 'Kitap dizinini aç'}>
          <span className="reader-chapter-name">{currentTopicLabel}</span>
          <span className="reader-chapter-sep" aria-hidden="true">·</span>
          <span className="reader-chapter-page">{de ? 'Seite' : 'Sayfa'} {currentPage}</span>
        </button>
      </div>
      <div className="reader-top-tools">
        <button type="button" className="reader-star-pill reader-glass" onClick={() => { stopCurrentAudio(); setGardenOpen(true); }} aria-label={de ? `${completedStars} Sterne gesammelt` : `${completedStars} yıldız toplandı`}>
          <Star size={16} fill="currentColor" aria-hidden="true" />
          <span>{completedStars} {de ? 'Sterne' : 'Yıldız'}</span>
        </button>
        {onLangChange && (
          <button
            type="button"
            className="reader-lang-pill reader-glass"
            onClick={() => onLangChange(de ? 'tr' : 'de')}
            aria-label={de ? 'Sprache: Deutsch (zu Türkisch wechseln)' : 'Dil: Türkçe (Almancaya geç)'}
            title={de ? 'Deutsch · Türkçeye geç' : 'Türkçe · Auf Deutsch wechseln'}
          >
            {de ? <FlagDE circle size={24} /> : <FlagTR circle size={24} />}
          </button>
        )}
        <button className="reader-guide-trigger reader-glass" onClick={()=>setGuide(true)} aria-label={de?'E-Book-Anleitung':'e-Kitap kullanım kılavuzu'}><CircleHelp size={18}/></button>
        <ThemePicker theme={preferences.theme} onChange={theme=>updatePreferences({theme})} lang={lang}/>
        <button className="reader-focus-toggle reader-glass" onClick={() => { setFocus(v => !v); setPanel(false); setSettings(false); }} aria-pressed={focus} aria-label={focus ? (de ? 'Steuerung anzeigen' : 'Kontrolleri göster') : (de ? 'Fokusmodus' : 'Odak modu')}><Focus size={17} /><span>{focus ? (de ? 'Steuerung anzeigen' : 'Kontrolleri göster') : (de ? 'Fokus' : 'Odak')}</span></button>
      </div>
      </>
      )}
      <div className="reader-viewport" ref={viewportRef} aria-describedby="reader-help">
        {isLivePage14 ? (
          <Page14LiveLesson
            lang={lang}
            speed={preferences.speed}
            completedStars={completedStars}
            theme={preferences.theme}
            fullscreen={fullscreen}
            focus={focus}
            onLangChange={onLangChange}
            onThemeChange={theme => updatePreferences({ theme })}
            onToggleFullscreen={toggleFullscreen}
            onToggleFocus={() => { setFocus(v => !v); setPanel(false); setSettings(false); }}
            onOpenGuide={() => setGuide(true)}
            onSwitchToBook={() => setPage14LiveMode(false)}
            onGoHome={() => {
              stopCurrentAudio();
              setPanel(false);
              setSettings(false);
              setGardenOpen(true);
            }}
            onLaunchSquirrel={() => {
              stopCurrentAudio();
              setPanel(false);
              setSettings(false);
              setSquirrelGameOpen(true);
            }}
            onLaunchMakhraj={() => {
              stopCurrentAudio();
              setPanel(false);
              setSettings(false);
              setActivitiesSession('makhraj');
              setActivitiesPage(14);
              setActivitiesOpen(true);
            }}
            onLaunchPairs={() => {
              stopCurrentAudio();
              setPanel(false);
              setSettings(false);
              setActivitiesSession('pairs');
              setActivitiesPage(14);
              setActivitiesOpen(true);
            }}
          />
        ) : (
        <>
        {currentPage === 14 && !spread && !page14LiveMode && (
          <button
            type="button"
            className="p14-live-return-pill"
            onClick={() => setPage14LiveMode(true)}
          >
            <Sparkles size={15} aria-hidden="true" />
            <span>{de ? 'Interaktive Lektion' : 'Canlı Ders Görünümü'}</span>
          </button>
        )}
        <div className={`reader-desk ${hasPage14Launchers ? 'has-page14-launchers' : ''}`} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={e => pointerUp(e, false)} onPointerCancel={e => pointerUp(e, true)} onClickCapture={e => { if (gesture.current?.moved) { e.preventDefault(); e.stopPropagation(); } }} style={{ '--page-width': `${pageWidth}px`, '--reader-zoom': zoom, '--page-height': `${pageWidth / ASPECT}px`, '--page-count': visible.length }}>
          <div className={`reader-book ${spread ? 'reader-spread' : ''} ${turn ? 'is-turning' : ''}`} onDragStart={e => e.preventDefault()} style={{ '--page-brightness': preferences.brightness }}>
            {visible.map((p, index) => {
              const hasPageActivities = activitiesForPage(p.page_number).length > 0;
              return (
                <div className={`reader-sheet ${hasPageActivities ? 'has-page-activities' : ''}`} ref={index === 0 ? pageRef : undefined} key={`${p.page_number}-${currentPage}`}>
                  <img src={`${assetUrl(p.image)}${imageVersion ? `?v=${imageVersion}` : ''}`} alt={`${de ? 'Originalbuch, Seite' : 'Orijinal kitap, sayfa'} ${p.page_number}`} draggable="false" onError={() => setFailed(v => ({ ...v, [p.page_number]: true }))} onLoad={() => setFailed(v => ({ ...v, [p.page_number]: false }))} />
                  {failed[p.page_number] ? <div className="image-error" role="alert"><p>{de ? 'Seite konnte nicht geladen werden.' : 'Sayfa yüklenemedi.'}</p><button className="button button-white" onClick={() => setImageVersion(v => v + 1)}>{de ? 'Erneut versuchen' : 'Tekrar dene'}</button></div> : (
                    <>
                      {p.hotspots.filter(h => ['audio', 'video', 'goto_page'].includes(h.type)).map((h, i) => <BookHotspot key={`${p.page_number}-${h.id}-${i}`} hotspot={h} pageImage={`${assetUrl(p.image)}${imageVersion ? `?v=${imageVersion}` : ''}`} label={titleFor(h, p, i)} audio={audio} disabled={Boolean(turn)} onActivate={() => playSpot(h, p, i)} />)}
                      {p.page_number === 14 && (
                        <Page14ActivityLaunchers
                          lang={lang}
                          pageWidth={pageWidth}
                          disabled={Boolean(turn)}
                          onGoHome={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setGardenOpen(true);
                          }}
                          onLaunchSquirrel={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setSquirrelGameOpen(true);
                          }}
                          onLaunchMakhraj={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setActivitiesSession('makhraj');
                            setActivitiesPage(14);
                            setActivitiesOpen(true);
                          }}
                          onLaunchPairs={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setActivitiesSession('pairs');
                            setActivitiesPage(14);
                            setActivitiesOpen(true);
                          }}
                        />
                      )}
                      {p.page_number === 15 && (
                        <Page15ActivityLaunchers
                          lang={lang}
                          pageWidth={pageWidth}
                          disabled={Boolean(turn)}
                          onGoHome={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setGardenOpen(true);
                          }}
                          onLaunchQuiz={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setQuiz15Open(true);
                          }}
                        />
                      )}
                      {p.page_number === 53 && (
                        <Page53ActivityLaunchers
                          lang={lang}
                          pageWidth={pageWidth}
                          disabled={Boolean(turn)}
                          onGoHome={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setGardenOpen(true);
                          }}
                          onLaunchLadder={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setKunut53Mode('ladder');
                          }}
                          onLaunchTrain={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setKunut53Mode('train');
                          }}
                          onLaunchEraser={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setKunut53Mode('eraser');
                          }}
                        />
                      )}
                      {p.page_number !== 14 && p.page_number !== 15 && p.page_number !== 53 && index === 0 && (
                        <PageHomeOnlyLauncher
                          lang={lang}
                          pageWidth={pageWidth}
                          disabled={Boolean(turn)}
                          onGoHome={() => {
                            stopCurrentAudio();
                            setPanel(false);
                            setSettings(false);
                            setGardenOpen(true);
                          }}
                        />
                      )}
                    </>
                  )}
                </div>
              );
            })}
            {turn && <div className={`reader-curl-spread ${spread ? '' : `curl-single curl-${turn.direction}`}`}><PaperCurl from={turn.from} to={turn.to} direction={turn.direction} single={!spread} onComplete={completeTurn} /></div>}
          </div>
        </div>
        </>
        )}
      </div>
      <button className="reader-edge reader-edge-prev reader-glass" onClick={() => go(currentPage - step)} disabled={currentPage === 6 || Boolean(turn)} aria-label={de ? 'Vorherige Seite' : 'Önceki sayfa'}><ChevronLeft size={23} /></button>
      <button className="reader-edge reader-edge-next reader-glass" onClick={() => go(currentPage + step)} disabled={currentPage + visible.length > total || Boolean(turn)} aria-label={de ? 'Nächste Seite' : 'Sonraki sayfa'}><ChevronRight size={23} /></button>
      {!isLivePage14 && (
      <div className="reader-bottom">
        <div className="reader-dock reader-glass" role="toolbar" aria-label={de ? 'Lesewerkzeuge' : 'Okuma araçları'}>
          <button ref={panelTrigger} className="reader-control reader-panel-trigger" onClick={togglePanel} aria-label={de ? 'Inhalt und Buchnavigation' : 'Dizin ve kitap gezinmesi'} aria-expanded={panel} aria-controls="reader-sidebar" data-tip={de ? 'Buchnavigation' : 'Dizin ve kitap gezinmesi'}><PanelLeft size={19} /><span>{de ? 'Inhalt' : 'Dizin'}</span></button>
          <span className="reader-dock-divider" />
          <div className="reader-page-navigation">
            <Control label={de ? 'Vorherige Seite' : 'Önceki sayfa'} onClick={() => go(currentPage - step)} disabled={currentPage === 6 || Boolean(turn)}><ChevronLeft size={19} /></Control>
            <form onSubmit={e => { e.preventDefault(); commitPage(); }}><input value={draft} onChange={e => setDraft(e.target.value)} onBlur={commitPage} inputMode="numeric" aria-label={de ? 'Seitennummer' : 'Sayfa numarası'} /><span>/ {total}</span></form>
            <Control label={de ? 'Nächste Seite' : 'Sonraki sayfa'} onClick={() => go(currentPage + step)} disabled={currentPage + visible.length > total || Boolean(turn)}><ChevronRight size={19} /></Control>
            <div className="reader-dock-progress" aria-hidden="true" title={`${readingPct}%`}><span style={{ width: `${readingPct}%` }} /></div>
          </div>
          <span className="reader-dock-divider" />
          <div className="reader-zoom-tools"><Control label={de ? 'Verkleinern' : 'Uzaklaştır'} onClick={() => zoomCenter(zoom - .15)} disabled={zoom <= .5}><ZoomOut size={18} /></Control><button className="reader-zoom-readout" onClick={() => zoomCenter(1)} aria-label={de ? 'An Seite anpassen' : 'Sayfaya sığdır'}>{Math.round(zoom * 100)}%</button><Control label={de ? 'Vergrößern' : 'Yakınlaştır'} onClick={() => zoomCenter(zoom + .15)} disabled={zoom >= 3}><ZoomIn size={18} /></Control></div>
          <Control label={saved ? (de ? 'Lesezeichen entfernen' : 'Yer imini kaldır') : (de ? 'Lesezeichen setzen' : 'Yer imi ekle')} onClick={toggleBookmark} aria-pressed={saved}><Bookmark size={18} fill={saved ? 'currentColor' : 'none'} /></Control>
          <button className="reader-control reader-layout-trigger" onClick={() => updatePreferences({ spread: !preferences.spread })} aria-pressed={spread} disabled={!wide} aria-label={de ? 'Doppelseite' : 'Çift sayfa'} data-tip={de ? 'Doppelseite' : 'Çift sayfa'}><Columns2 size={18} /></button>
          <Control label={fullscreen ? (de ? 'Vollbild verlassen' : 'Tam ekrandan çık') : (de ? 'Vollbild' : 'Tam ekran')} onClick={toggleFullscreen}>{fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</Control>
          <button ref={settingsTrigger} className="reader-control" aria-label={de ? 'Leseeinstellungen' : 'Okuma ayarları'} aria-expanded={settings} aria-controls="reader-settings" data-tip={de ? 'Leseeinstellungen' : 'Okuma ayarları'} onClick={() => setSettings(v => !v)}><SlidersHorizontal size={18} /></button>
          <span className="reader-dock-divider" />
          <Control
            label={de ? 'Startseite' : 'Anasayfa'}
            onClick={() => {
              stopCurrentAudio();
              setPanel(false);
              setSettings(false);
              setGardenOpen(true);
            }}
          >
            <Home size={18} />
          </Control>
        </div>
        {settings && <div id="reader-settings" className="reader-settings reader-glass" ref={settingsRef} role="dialog" aria-label={de ? 'Leseeinstellungen' : 'Okuma ayarları'} onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setSettings(false); settingsTrigger.current?.focus(); } }}><div className="reader-settings-title"><h2>{de ? 'Leseeinstellungen' : 'Okuma ayarları'}</h2><Control label={de ? 'Schließen' : 'Kapat'} onClick={() => { setSettings(false); settingsTrigger.current?.focus(); }}><X size={17} /></Control></div>
          <fieldset><legend>{de ? 'Hintergrund' : 'Okuma zemini'}</legend><div className="reader-options">{[['aqua', Sun, de ? 'Sonnengarten' : 'Güneşli Bahçe'], ['dark', Moon, de ? 'Nachtgarten' : 'Gece Bahçesi']].map(([value, Icon, label]) => <button key={value} onClick={() => updatePreferences({ theme: value })} aria-pressed={preferences.theme === value}><Icon size={17} />{label}</button>)}</div></fieldset>
          <fieldset><legend>{de ? 'Seitenansicht' : 'Sayfa görünümü'}</legend><div className="reader-options"><button onClick={() => updatePreferences({ spread: false })} aria-pressed={!preferences.spread}><File size={17} />{de ? 'Einzelseite' : 'Tek sayfa'}</button><button onClick={() => updatePreferences({ spread: true })} disabled={!wide} aria-pressed={preferences.spread && wide}><Columns2 size={17} />{de ? 'Doppelseite' : 'Çift sayfa'}</button></div>{!wide && <p>{de ? 'Doppelseiten sind auf breiten Bildschirmen verfügbar.' : 'Çift sayfa geniş ekranlarda kullanılabilir.'}</p>}</fieldset>
          <div className="reader-fit-options"><button onClick={() => zoomCenter(1)}><BookOpen size={16} />{de ? 'Ganze Seite' : 'Sayfaya sığdır'}</button><button onClick={fitWidth}><Eye size={16} />{de ? 'Seitenbreite' : 'Genişliğe sığdır'}</button></div>
          <label className="reader-settings-row"><span><ZoomIn size={16} />{de ? 'Zoom' : 'Yakınlaştırma'} · {Math.round(zoom * 100)}%</span><input type="range" min=".5" max="3" step=".05" value={zoom} onChange={e => zoomCenter(Number(e.target.value))} /></label>
          <label className="reader-settings-row"><span><Volume2 size={16} />{de ? 'Audiotempo' : 'Seslendirme hızı'}</span><select value={preferences.speed} onChange={e => updatePreferences({ speed: Number(e.target.value) })}>{[.5, .75, 1, 1.25, 1.5, 2].map(value => <option value={value} key={value}>{value}×</option>)}</select></label>
          <label className="reader-activity-toggle">
            <span>{de ? 'Aktivitäten & Spiele anzeigen' : 'Etkinlikleri ve oyunları göster'}</span>
            <input type="checkbox" checked={preferences.activitiesEnabled === true} onChange={e => updatePreferences({ activitiesEnabled: e.target.checked })} />
          </label>
          <fieldset><legend>{de ? 'Sprache' : 'Dil'}</legend><div className="reader-options"><button type="button" className="reader-lang-btn" onClick={() => onLangChange?.('tr')} aria-pressed={lang === 'tr'}><FlagTR /><span>Türkçe</span></button><button type="button" className="reader-lang-btn" onClick={() => onLangChange?.('de')} aria-pressed={lang === 'de'}><FlagDE /><span>Deutsch</span></button></div></fieldset>
        </div>}
      </div>
      )}
      {!isLivePage14 && (
      <p id="reader-help" className="reader-help">{de ? 'Mausrad / Pinch: Zoom · Ziehen: Blättern / Verschieben · 0: ganze Seite' : (compactStage ? 'Yana kaydır: sayfa çevir · İki parmakla: büyüt / küçült' : 'Tekerlek / iki parmak: yakınlaştır · Sürükle: sayfa çevir / gezin · 0: sayfaya sığdır')}</p>
      )}
      <span className="sr-only" role="status" aria-live="polite">{de ? 'Seite' : 'Sayfa'} {currentPage}{visible.length === 2 ? `–${currentPage + 1}` : ''} / {total}</span>
      {fullscreenError && <p className="reader-notice" role="status">{fullscreenError}<button onClick={() => setFullscreenError('')} aria-label={de ? 'Schließen' : 'Kapat'}><X size={15} /></button></p>}
    </div>
    {preferences.activitiesEnabled===null&&(
      <ReaderWelcome
        lang={lang}
        currentPage={currentPage}
        totalPages={totalBookPages}
        completedCount={completedStars}
        completedIds={reader.activityProgress?.completed || []}
        theme={preferences.theme}
        speed={preferences.speed}
        onChoose={activitiesEnabled => { updatePreferences({ activitiesEnabled }); setGardenOpen(false); }}
        onJumpPage={page => { updatePreferences({ activitiesEnabled: true }); setGardenOpen(false); go(page); }}
        onLaunchGame={launchGameFromHub}
        onThemeChange={theme => updatePreferences({ theme })}
        onLangChange={onLangChange}
      />
    )}
    {gardenOpen && preferences.activitiesEnabled !== null && (
      <GardenHub
        lang={lang}
        currentPage={currentPage}
        totalPages={totalBookPages}
        completedCount={completedStars}
        completedIds={reader.activityProgress?.completed || []}
        theme={preferences.theme}
        speed={preferences.speed}
        isWelcome={false}
        onClose={() => setGardenOpen(false)}
        onJumpPage={page => { setGardenOpen(false); go(page); }}
        onLaunchGame={launchGameFromHub}
        onThemeChange={theme => updatePreferences({ theme })}
        onLangChange={onLangChange}
      />
    )}
    {activitiesOpen&&(hasActivities||activitiesPage!==null)&&<ActivityDrawer pages={activityPages.length?activityPages:[activitiesPage]} initialSession={activitiesSession} initialPage={activitiesPage} lang={lang} speed={preferences.speed} progress={reader.activityProgress||{completed:[],attempts:[]}} effects={effects} onEffectsChange={onEffectsChange} onFinish={(p,id,result)=>onReaderChange({activityProgress:finishActivity(reader.activityProgress,p,id,result)})} onClose={closeActivities}/>}
    {squirrelGameOpen && (
      <ReaderDialog
        labelledBy="squirrel-workshop-title"
        onClose={() => {
          stopCurrentAudio();
          setSquirrelGameOpen(false);
        }}
        className="activity-drawer-backdrop squirrel-modal-backdrop"
      >
        <h2 id="squirrel-workshop-title" className="sr-only">{de ? 'Eichhörnchen-Jagd' : 'Sincap Harf Avı'}</h2>
        <div className="activity-drawer-body">
          <SquirrelWorkshop
            key={`squirrel-workshop-page-14`}
            lang={lang}
            speed={preferences.speed}
            backLabel={de ? 'Zurück' : 'Geri'}
            headerActions={(
              <>
                <button
                  className="activity-btn"
                  aria-label={effects ? (de ? 'Spielklänge ausschalten' : 'Etkinlik seslerini kapat') : (de ? 'Spielklänge einschalten' : 'Etkinlik seslerini aç')}
                  aria-pressed={effects}
                  onClick={() => {
                    sfx.enabled = !effects;
                    onEffectsChange?.(!effects);
                  }}
                >
                  {effects ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>
                <button
                  className="activity-btn"
                  onClick={() => {
                    stopCurrentAudio();
                    setSquirrelGameOpen(false);
                  }}
                  aria-label={de ? 'Spiel schließen' : 'Oyunu kapat'}
                >
                  <X size={18} />
                  <span className="activity-close-label">{de ? 'Schließen' : 'Kapat'}</span>
                </button>
              </>
            )}
            onBack={() => {
              stopCurrentAudio();
              setSquirrelGameOpen(false);
            }}
            onFinish={result => {
              onReaderChange({
                activityProgress: finishActivity(reader.activityProgress, 14, 'squirrel', result)
              });
            }}
          />
        </div>
      </ReaderDialog>
    )}
    {kunut53Mode && (
      <ReaderDialog
        labelledBy="kunut-workshop-title"
        onClose={() => {
          stopCurrentAudio();
          setKunut53Mode(null);
        }}
        className="activity-drawer-backdrop kunut-modal-backdrop"
      >
        <header className="activity-drawer-header">
          <div className="activity-brand">
            <ElifbaMark />
            <div>
              <h2 id="kunut-workshop-title">{de ? 'Qunût-Bittgebete (1 & 2)' : 'Kunût Duaları (1 & 2)'}</h2>
            </div>
          </div>
          <div className="activity-header-actions">
            <button
              className="activity-btn"
              aria-label={effects ? (de ? 'Spielklänge ausschalten' : 'Etkinlik seslerini kapat') : (de ? 'Spielklänge einschalten' : 'Etkinlik seslerini aç')}
              aria-pressed={effects}
              onClick={() => {
                sfx.enabled = !effects;
                onEffectsChange?.(!effects);
              }}
            >
              {effects ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            <button
              className="activity-btn"
              onClick={() => {
                stopCurrentAudio();
                setKunut53Mode(null);
              }}
              aria-label={de ? 'Schließen' : 'Kapat'}
            >
              <X size={19} />
              <span className="activity-close-label">{de ? 'Schließen' : 'Kapat'}</span>
            </button>
          </div>
        </header>
        <div className="activity-drawer-body">
          <KunutWorkshop
            key={`kunut-53-${kunut53Mode}`}
            initialMode={kunut53Mode}
            lang={lang}
            speed={preferences.speed}
            backLabel={de ? 'Zurück' : 'Geri'}
            onBack={() => {
              stopCurrentAudio();
              setKunut53Mode(null);
            }}
          />
        </div>
      </ReaderDialog>
    )}
    {quiz15Open && (
      <ReaderDialog
        labelledBy="quiz-workshop-title"
        onClose={() => {
          stopCurrentAudio();
          setQuiz15Open(false);
        }}
        className="activity-drawer-backdrop quiz-modal-backdrop"
      >
        <header className="activity-drawer-header">
          <div className="activity-brand">
            <ElifbaMark />
            <div>
              <h2 id="quiz-workshop-title">{de ? 'Buchstaben-Quiz' : 'Harf Testi'}</h2>
            </div>
          </div>
          <div className="activity-header-actions">
            <button
              className="activity-btn"
              aria-label={effects ? (de ? 'Spielklänge ausschalten' : 'Etkinlik seslerini kapat') : (de ? 'Spielklänge einschalten' : 'Etkinlik seslerini aç')}
              aria-pressed={effects}
              onClick={() => {
                sfx.enabled = !effects;
                onEffectsChange?.(!effects);
              }}
            >
              {effects ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            <button
              className="activity-btn"
              onClick={() => {
                stopCurrentAudio();
                setQuiz15Open(false);
              }}
              aria-label={de ? 'Quiz schließen' : 'Yarışmayı kapat'}
            >
              <X size={19} />
              <span className="activity-close-label">{de ? 'Schließen' : 'Kapat'}</span>
            </button>
          </div>
        </header>
        <div className="activity-drawer-body">
          <Page15QuizWorkshop
            key="quiz-workshop-page-15"
            lang={lang}
            speed={preferences.speed}
            backLabel={de ? 'Zum Buch' : 'Kitaba Dön'}
            onBack={() => {
              stopCurrentAudio();
              setQuiz15Open(false);
            }}
            onFinish={result => {
              onReaderChange({
                activityProgress: finishActivity(reader.activityProgress, 15, 'quiz', result)
              });
            }}
          />
        </div>
      </ReaderDialog>
    )}
  </section>;
}
