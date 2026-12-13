import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock, ExternalLink, Gamepad2, GraduationCap,
  LibraryBig, MessageSquarePlus, Play, RefreshCw, RotateCcw, Search, Sun, Volume2 } from 'lucide-react';
import ElifbaMark from '../../components/common/ElifbaMark.jsx';
import { openSiteFeedback } from '../components/SiteFeedbackModal.jsx';
import { nextReading, readingOnEntry, rememberReading } from '../data/homeReadings.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { SectionIcon, ActivityIcon } from '../../components/common/GardenIcons.jsx';
import { LETTERS, letterName } from '../../data/alphabetData.js';
import { playAudioFile, sfx } from '../../utils/audioPlayer.js';
import { navigate, useRoute } from '../../utils/navigation.js';
import { SITE_MAIN_SECTIONS, SITE_SECTIONS, SITE_ACTIVITIES, SITE_ACTIVE_LESSONS, findNextResumeLesson } from '../data/siteCurriculum.js';
import {
  getActivityEntry,
  getLessonStatus,
  getTopicProgressSummary,
  resetActivityProgress,
  useSiteProgress,
} from '../utils/siteProgress.js';
import '../styles/site-home.css';

const chapters = SITE_MAIN_SECTIONS.map(section => ({
  ...section,
  topics: SITE_SECTIONS.find(item => item.id === section.id).topics,
  first: SITE_ACTIVE_LESSONS.find(item => item.sectionId === section.id),
}));

const normalize = text => text.toLowerCase().normalize('NFD')
  .replace(/\p{M}|['’]/gu, '').replaceAll('ı', 'i').trim();

const banners = {
  1: { tr: ['Kur’an Harfleri', 'Harfleri tanı, dinle ve tekrar et.'],
       de: ['Koranbuchstaben', 'Hör dir die Buchstaben an und sprich nach.'] },
  2: { tr: ['Ezan ve Kâmet', 'Ezanı dinle, metni takip et.'],
       de: ['Ezan und Kâmet', 'Hör zu und lies den Gebetsruf mit.'] },
  3: { tr: ['Fâtiha Suresi', 'Namaz surelerini Fâtiha ile tanı.'],
       de: ['Sure Fâtiha', 'Lerne die erste Sure des Korans kennen.'] },
  4: { tr: ['32 Farz', 'İslam’ın ve imanın şartlarını keşfet.'],
       de: ['32 Pflichten', 'Entdecke die Grundlagen des Glaubens.'] },
};

function HomeReading({ de, readingRef }) {
  const lang = de ? 'de' : 'tr';
  const [reading, setReading] = useState(() => readingOnEntry(lang));
  useEffect(() => rememberReading(reading, lang), [reading, lang]);
  const label = reading.type === 'verse'
    ? (de ? 'Koranvers' : 'Ayet meali')
    : (de ? 'Hadith' : 'Hadis-i şerif');
  const next = de ? 'Nächster Vers oder Hadith' : 'Başka bir ayet veya hadis';
  return (
    <figure className="gp-reading" ref={readingRef} tabIndex={-1}>
      <div aria-live="polite" aria-atomic="true">
        <div className="gp-label">
          {label}{reading.excerpt && <span>{de ? 'Auszug' : 'Alıntı'}</span>}
        </div>
        <blockquote>{de ? '„' + reading.text + '“' : '“' + reading.text + '”'}</blockquote>
        <a href={reading.url} target="_blank" rel="noopener noreferrer"
          title={de ? 'Quelle in neuem Tab öffnen' : 'Kaynağı yeni sekmede aç'}>
          Diyanet · {reading.source} <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
      <button className="gp-next-reading" aria-label={next} title={next}
        onClick={() => setReading(current => nextReading(current.url, lang))}>
        <RefreshCw size={16} aria-hidden="true" />
      </button>
    </figure>
  );
}

function Pager({ page, pages, onChange, de }) {
  if (pages <= 1) return null;
  return (
    <div className="gp-pager">
      <button disabled={!page} aria-label={de ? 'Vorige Seite' : 'Önceki sayfa'}
        onClick={() => onChange(page - 1)}><ChevronLeft size={18} /></button>
      <span aria-live="polite">{page + 1} / {pages}</span>
      <button disabled={page + 1 >= pages} aria-label={de ? 'Nächste Seite' : 'Sonraki sayfa'}
        onClick={() => onChange(page + 1)}><ChevronRight size={18} /></button>
    </div>
  );
}

function TopicBranch({ topic, de, showAll, open, searching, progress, onToggle, onStart }) {
  const hasChildren = Boolean(topic.subtopics?.length);
  const summary = getTopicProgressSummary(topic, progress);
  const soon = <span className="gp-soon"><Clock size={15} />{de ? 'Bald' : 'Yakında'}</span>;
  const targetRoute = hasChildren && topic.hubRoute ? topic.hubRoute : topic.route;
  const branchId = 'gp-branch-' + topic.id;
  const isExpanded = Boolean(hasChildren && (open || searching));

  if (hasChildren && topic.active) {
    return (
      <li>
        <div className={`gp-row-split ${isExpanded ? 'is-open' : ''}`}>
          <button
            type="button"
            className="gp-row gp-row-main"
            data-lesson={targetRoute || undefined}
            onClick={() => onStart({ ...topic, route: targetRoute })}
          >
            <span className={`gp-number ${summary.status === 'done' ? 'is-done' : ''}`}>
              {showAll && topic.sectionId + '.'}{String(topic.lessonNumber).padStart(2, '0')}
            </span>
            <span>{de ? topic.nameDe : topic.nameTr}</span>
          </button>
          <div className="gp-row-actions">
            <button
              type="button"
              className={`gp-progress-pill gp-expand-pill is-${summary.status}`}
              aria-expanded={isExpanded}
              aria-controls={branchId}
              title={de ? 'Unterlektionen anzeigen' : 'Alt konuları göster/gizle'}
              onClick={onToggle}
            >
              <span>
                {summary.status === 'done'
                  ? `✓ ${summary.done}/${summary.total}`
                  : summary.status === 'prog'
                    ? `● ${summary.done}/${summary.total}`
                    : `${summary.total} ${de ? (summary.total === 1 ? 'Lektion' : 'Lektionen') : 'ders'}`}
              </span>
              <ChevronDown size={14} className={isExpanded ? 'is-rotated' : ''} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="gp-hub-arrow"
              aria-label={de ? `${topic.nameDe} öffnen` : `${topic.nameTr} sayfasını aç`}
              title={de ? 'Themenübersicht öffnen' : 'Alt konu sayfasını aç'}
              onClick={() => onStart({ ...topic, route: targetRoute })}
            >
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
        <ol id={branchId} className="gp-branch" hidden={!isExpanded}>
          {topic.subtopics.map(child => {
            const childStatus = getLessonStatus(child.route, progress);
            return (
              <li key={child.id}>
                <button className="gp-row" data-lesson={child.route} disabled={!child.active} onClick={() => onStart(child)}>
                  <Play size={12} fill="currentColor" />
                  <span>{de ? child.nameDe : child.nameTr}</span>
                  <span className="gp-row-meta">
                    {childStatus === 'done' && (
                      <span className="gp-progress-pill is-done" title={de ? 'Abgeschlossen' : 'Tamamlandı'}>
                        <CheckCircle2 size={12} aria-hidden="true" />
                      </span>
                    )}
                    {childStatus === 'prog' && (
                      <span className="gp-progress-pill is-prog" title={de ? 'In Arbeit' : 'Devam Ediyor'}>●</span>
                    )}
                    {child.active ? <ArrowRight size={16} /> : soon}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </li>
    );
  }

  return (
    <li>
      <button
        className="gp-row"
        data-lesson={targetRoute || undefined}
        disabled={!topic.active}
        onClick={() => onStart({ ...topic, route: targetRoute })}
      >
        <span className={`gp-number ${summary.status === 'done' ? 'is-done' : ''}`}>
          {showAll && topic.sectionId + '.'}{String(topic.lessonNumber).padStart(2, '0')}
        </span>
        <span>{de ? topic.nameDe : topic.nameTr}</span>
        {!topic.active ? soon : (
          <span className="gp-row-meta">
            {summary.status === 'done' && (
              <span className="gp-progress-pill is-done" title={de ? 'Abgeschlossen' : 'Tamamlandı'}>
                <CheckCircle2 size={13} aria-hidden="true" />
              </span>
            )}
            {summary.status === 'prog' && (
              <span className="gp-progress-pill is-prog" title={de ? 'In Arbeit' : 'Devam Ediyor'}>●</span>
            )}
            <ArrowRight size={17} />
          </span>
        )}
      </button>
    </li>
  );
}

const ALL_TOPICS_PER_PAGE = 14;
const SINGLE_COLUMN_LIMIT = 7;
const GAMES_PER_PAGE = 9;

function pageForItem(items, id, pageSize, field = 'id') {
  if (!id) return 0;
  const index = items.findIndex(item => item[field] === id);
  return Math.floor(Math.max(0, index) / pageSize);
}

export default function HomePage({
  lang = 'tr',
  speed = 1,
  onNavigate,
  ebookHref,
  initialQuickTab = 'sections',
  initialSectionId = 1,
  initialExpandedTopicId,
  returnRoute,
  initialActivityKey,
  ...settings
}) {
  const de = lang === 'de';
  const route = useRoute();
  const chapterRef = useRef(null);
  const topicsRef = useRef(null);
  const readingRef = useRef(null);
  const compact = () => window.matchMedia('(max-width: 720px), (max-height: 520px) and (orientation: landscape)').matches;
  const reveal = (node, block = 'start') => {
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block, behavior: 'instant' });
  };
  useEffect(() => {
    if (!returnRoute || !compact()) return;
    const frame = requestAnimationFrame(() => {
      const row = Array.from(topicsRef.current?.querySelectorAll('[data-lesson]') || [])
        .find(node => node.dataset.lesson === returnRoute);
      if (row) reveal(row, 'center');
    });
    return () => cancelAnimationFrame(frame);
  }, [returnRoute]);
  const params = new URLSearchParams(route.split('?')[1]);
  const linkedChapter = chapters.find(item => item.id === Number(params.get('bolum')));
  const chapter = linkedChapter ?? chapters.find(item => item.id === initialSectionId) ?? chapters[0];
  const [games, setGames] = useState(!linkedChapter && initialQuickTab === 'activities');
  const [all, setAll] = useState(!linkedChapter && initialSectionId === 'all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(() => all
    ? pageForItem(SITE_SECTIONS.flatMap(section => section.topics), initialExpandedTopicId, ALL_TOPICS_PER_PAGE)
    : 0);
  // Start collapsed on homepage so both columns stay balanced; clicking the pill opens inline subtopics.
  const [expandedId, setExpandedId] = useState(null);
  const goToPage = next => {
    setPage(next);
    setExpandedId(null);
  };
  const [gamePage, setGamePage] = useState(() => pageForItem(SITE_ACTIVITIES, initialActivityKey, GAMES_PER_PAGE, 'key'));
  const [confirmActReset, setConfirmActReset] = useState(false);
  const siteProgress = useSiteProgress();
  const [letter] = useState(() => LETTERS[new Date().getDate() % Math.min(28, LETTERS.length)]);
  const name = item => de ? item.nameDe : item.nameTr;
  const title = item => de ? item.titleDe : item.titleTr;
  const term = normalize(query);
  const showAll = all || !!term;
  const resumeInfo = findNextResumeLesson(chapter.id, siteProgress);
  const first = resumeInfo?.lesson || chapter.first;
  const [heading, intro] = banners[chapter.id][lang];
  const start = item => {
    if (!item?.route || item.active === false) return;
    sfx.playStar();
    onNavigate(item.route);
  };
  const select = item => {
    if (compact()) requestAnimationFrame(() => reveal(topicsRef.current));
    navigate('/?bolum=' + item.id, { replace: true });
    goToPage(0);
    setAll(false);
    setQuery('');
    sfx.playStar();
  };
  const visible = (showAll ? chapters : [chapter]).flatMap(section =>
    section.topics.flatMap(topic => {
      const row = { ...topic, sectionId: section.id };
      if (!term) return [row];
      const matches = topic.subtopics?.filter(sub => normalize(name(sub)).includes(term));
      if (matches?.length) return [{ ...row, subtopics: matches }];
      return normalize(name(topic)).includes(term) ? [row] : [];
    })
  );
  // Individual chapters always expose every topic. Only combined results are paged.
  const pages = showAll ? Math.ceil(visible.length / ALL_TOPICS_PER_PAGE) : 1;
  const currentPage = Math.min(page, Math.max(0, pages - 1));
  const topics = showAll
    ? visible.slice(currentPage * ALL_TOPICS_PER_PAGE, (currentPage + 1) * ALL_TOPICS_PER_PAGE)
    : visible;
  const split = topics.length > SINGLE_COLUMN_LIMIT ? Math.floor(topics.length / 2) : 0;
  const columns = split ? [topics.slice(0, split), topics.slice(split)] : [topics];
  const expanded = expandedId ? topics.find(topic => topic.id === expandedId) : null;

  return (
    <div className="gp" data-chapter={games ? 1 : chapter.id}>
      <header>
        <div className="gp-width gp-bar">
          <div className="gp-logo">
            <ElifbaMark className="gp-mark" />
            {de ? 'Elif-Ba Garten' : 'Elif-Ba Bahçesi'}
          </div>
          <nav aria-label={de ? 'Hauptmenü' : 'Ana menü'}>
            <button aria-pressed={!games} onClick={() => setGames(false)}>
              <GraduationCap />{de ? 'Lektionen' : 'Dersler'}
            </button>
            <button aria-pressed={games} onClick={() => setGames(true)}>
              <Gamepad2 />{de ? 'Aktivitäten' : 'Etkinlikler'}
            </button>
          </nav>
          <div className="gp-bar-right">
            <button
              type="button"
              className="gp-feedback-btn"
              onClick={openSiteFeedback}
              title={de ? 'Feedback & Fehler melden' : 'Görüş ve hata bildir'}
            >
              <MessageSquarePlus size={15} aria-hidden="true" />
              <span>{de ? 'Feedback' : 'Görüş / Hata'}</span>
            </button>
            <SiteSettingsMenu {...settings} lang={lang} ebookHref={ebookHref} />
          </div>
        </div>
      </header>

      <div className="gp-width gp-content">
        <div className="gp-top">
          <section className="gp-banner">
            <div className="gp-copy">
              <div className="gp-label">
                <BookOpen size={17} />
                {games ? (de ? 'Aktivitäten' : 'Etkinlikler') : (de ? chapter.labelDe : chapter.labelTr)}
                {!games && (
                  <span>
                    {resumeInfo?.mode === 'resume'
                      ? `${resumeInfo.index + 1}/${resumeInfo.total} · ${de ? 'Weiter' : 'Kaldığın yer'}`
                      : resumeInfo?.mode === 'review'
                        ? (de ? 'Abgeschlossen ✓' : 'Tamamlandı ✓')
                        : (de ? 'Lektion 1' : '1. Ders')}
                  </span>
                )}
              </div>
              <h1>{games ? (de ? 'Spielend lernen' : 'Oynayarak öğren')
                : heading}</h1>
              <p>{games ? (de ? 'Wähle ein Spiel und übe die Buchstaben.' : 'Bir oyun seç ve harfleri pekiştir.')
                : intro}</p>
              {games || first ? (
                <button className="gp-start" onClick={() => start(games ? SITE_ACTIVITIES[0] : first)}>
                  <Play size={16} fill="currentColor" />
                  {games
                    ? (de ? SITE_ACTIVITIES[0].de : SITE_ACTIVITIES[0].tr)
                    : resumeInfo?.mode === 'resume'
                      ? `${de ? 'Weiter' : 'Devam et'}: ${name(first)}`
                      : resumeInfo?.mode === 'review'
                        ? (de ? 'Nochmal üben' : 'Baştan tekrar et')
                        : (de ? 'Lektion starten' : 'Derse başla')}
                </button>
              ) : (
                <span className="gp-start gp-upcoming"><Clock size={17} />{de ? 'Bald verfügbar' : 'Yakında'}</span>
              )}
              <button className="gp-mobile-link" onClick={() => reveal(readingRef.current)}>
                {de ? 'Vers / Hadith und Buchstabe' : 'Ayet / hadis ve günün harfi'} ↓
              </button>
            </div>
            <HomeReading readingRef={readingRef} key={lang} de={de} />
          </section>
          <button className="gp-daily" disabled={!letter.audio}
            onClick={() => playAudioFile(letter.audio, {
              label: letterName(letter, lang), speed, presentation: 'activity',
            })}>
            <span className="gp-daily-title"><Sun size={21} />{de ? 'Buchstabe des Tages' : 'Günün Harfi'}</span>
            <span className="gp-glyph font-quran" lang="ar" dir="rtl">{letter.char}</span>
            <span className="gp-listen"><Volume2 size={18} />{de ? 'Hören' : 'Dinle'}</span>
          </button>
        </div>

        {games ? (() => {
          const actDoneCount = SITE_ACTIVITIES.filter(a => getActivityEntry(a.key, siteProgress).status === 'done').length;
          const actPlayedCount = SITE_ACTIVITIES.filter(a => getActivityEntry(a.key, siteProgress).plays > 0).length;
          const actPct = SITE_ACTIVITIES.length ? Math.round((actDoneCount / SITE_ACTIVITIES.length) * 100) : 0;
          return (
            <section>
              <div className="gp-head">
                <h2>
                  {de ? 'Aktivitäten' : 'Etkinlikler'}{' '}
                  <small>
                    {actDoneCount}/{SITE_ACTIVITIES.length} {de ? 'erledigt' : 'tamamlandı'}
                  </small>
                </h2>
                <div className="gp-games-controls">
                  {actPlayedCount > 0 && (
                    <button
                      type="button"
                      className="gp-act-reset-btn"
                      onClick={() => setConfirmActReset(v => !v)}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>{de ? 'Zurücksetzen' : 'Sıfırla'}</span>
                    </button>
                  )}
                  <Pager de={de} page={gamePage} pages={Math.ceil(SITE_ACTIVITIES.length / GAMES_PER_PAGE)}
                    onChange={setGamePage} />
                </div>
              </div>
              {confirmActReset && (
                <div className="gp-confirm-strip" role="alert">
                  <span>
                    {de
                      ? 'Fortschritt aller Aktivitäten zurücksetzen?'
                      : 'Tüm etkinliklerin yapılma ve tamamlanma durumu sıfırlansın mı?'}
                  </span>
                  <div className="gp-confirm-actions">
                    <button type="button" className="gp-btn-cancel" onClick={() => setConfirmActReset(false)}>
                      {de ? 'Abbrechen' : 'İptal'}
                    </button>
                    <button
                      type="button"
                      className="gp-btn-danger"
                      onClick={() => {
                        resetActivityProgress();
                        setConfirmActReset(false);
                        sfx.playStar();
                      }}
                    >
                      {de ? 'Ja, zurücksetzen' : 'Evet, Sıfırla'}
                    </button>
                  </div>
                </div>
              )}
              <div className="gp-act-progress-bar" aria-hidden="true">
                <div className="gp-act-progress-fill" style={{ width: `${actPct}%` }} />
              </div>
              <div className="gp-games">
                {SITE_ACTIVITIES.slice(gamePage * GAMES_PER_PAGE, (gamePage + 1) * GAMES_PER_PAGE).map(item => {
                  const entry = getActivityEntry(item.key, siteProgress);
                  return (
                    <button
                      key={item.key}
                      className={entry.status === 'done' ? 'is-done' : ''}
                      disabled={!item.active}
                      onClick={() => start(item)}
                    >
                      <ActivityIcon id={item.id} />
                      <span>
                        {item[lang]}
                        <small>{item.hint[lang]}</small>
                      </span>
                      <span className="gp-game-status">
                        {entry.status === 'done' ? (
                          <span className="gp-progress-pill is-done">
                            ✓ {entry.best || (de ? 'Erledigt' : 'Tamamlandı')}
                          </span>
                        ) : entry.plays > 0 ? (
                          <span className="gp-progress-pill is-prog">
                            ● {entry.completed != null ? entry.completed + '/2 ' + (de ? 'Gebete' : 'dua') : entry.plays + '×'}
                          </span>
                        ) : null}
                        <ChevronRight size={18} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })() : (
          <div className="gp-catalog">
            <section ref={chapterRef} tabIndex={-1}>
              <div className="gp-head">
                <h2>{de ? 'Lernstationen' : 'Öğrenme Durakları'}</h2>
              </div>
              <div className="gp-chapters">
                {chapters.map(item => (
                  <button key={item.id} aria-pressed={!showAll && item.id === chapter.id}
                    onClick={() => select(item)}>
                    <SectionIcon id={item.id} />
                    <span><small>{de ? item.labelDe : item.labelTr}</small>{title(item)}</span>
                    <ChevronRight size={19} />
                  </button>
                ))}
              </div>
            </section>
            <section ref={topicsRef} tabIndex={-1}>
              <div className="gp-head">
                <h2>{term ? (de ? 'Suchergebnisse' : 'Sonuçlar')
                  : showAll ? (de ? 'Alle Lektionen' : 'Tüm Dersler') : (de ? chapter.labelDe : chapter.labelTr)}
                  {' '}<small aria-live="polite">{visible.length} {de ? (visible.length === 1 ? 'Thema' : 'Themen') : 'konu'}</small>
                </h2>
                <button className="gp-mobile-link gp-up" onClick={() => reveal(chapterRef.current)}>
                  ↑ {de ? 'Kapitel' : 'Bölüm değiştir'}
                </button>
                <Pager page={currentPage} pages={pages} onChange={goToPage} de={de} />
                <button className="gp-all" onClick={() => { setAll(!showAll); setQuery(''); goToPage(0); }}>
                  <LibraryBig size={16} />
                  {showAll ? (de ? chapter.labelDe : chapter.labelTr) : (de ? 'Alle zeigen' : 'Tümünü göster')}
                </button>
                <label className="gp-search site-search-field">
                  <Search size={17} />
                  <input type="search" data-site-search="true" value={query}
                    placeholder={de ? 'Lektionen suchen' : 'Tüm derslerde ara'}
                    aria-label={de ? 'Alle Lektionen durchsuchen' : 'Tüm derslerde ara'}
                    onChange={event => {
                      setQuery(event.target.value);
                      goToPage(0);
                    }} />
                </label>
              </div>
              {!visible.length && <p role="status">{de ? 'Keine Lektion gefunden.' : 'Ders bulunamadı.'}</p>}
              {topics.length > 0 && (
                <div className={split ? 'gp-tree gp-tree-pair' : 'gp-tree'}>
                  {columns.map(rows => (
                    <ol key={rows[0].id} className="gp-topics" style={{
                      '--parents': rows.length,
                      '--children': term
                        ? rows.reduce((sum, r) => sum + (r.subtopics?.length || 0), 0)
                        : (rows.includes(expanded) ? expanded.subtopics.length : 0),
                    }}>
                      {rows.map(topic => (
                        <TopicBranch
                          key={topic.id}
                          topic={topic}
                          de={de}
                          showAll={showAll}
                          open={expanded?.id === topic.id}
                          searching={Boolean(term)}
                          progress={siteProgress}
                          onToggle={() => setExpandedId(expanded?.id === topic.id ? null : topic.id)}
                          onStart={start}
                        />
                      ))}
                    </ol>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
