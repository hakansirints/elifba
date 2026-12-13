import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { sfx } from '../../utils/audioPlayer.js';
import { SITE_ACTIVE_LESSONS, findLessonTrail } from '../data/siteCurriculum.js';
import { markLessonCompleted } from '../utils/siteProgress.js';
import '../styles/site-dynamic-island.css';

export default function SiteDynamicIsland({
  path,
  lang = 'tr',
  open = false,
  onOpenChange,
  onNavigate,
}) {
  const de = lang === 'de';
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [celebration, setCelebration] = useState(null);

  const curIdx = useMemo(
    () => SITE_ACTIVE_LESSONS.findIndex((l) => l.route === path),
    [path]
  );

  const trail = useMemo(() => findLessonTrail(path), [path]);
  const isLesson = curIdx >= 0;
  const current = isLesson ? SITE_ACTIVE_LESSONS[curIdx] : null;
  const prevLesson = curIdx > 0 ? SITE_ACTIVE_LESSONS[curIdx - 1] : null;
  const nextLesson =
    curIdx >= 0 && curIdx < SITE_ACTIVE_LESSONS.length - 1
      ? SITE_ACTIVE_LESSONS[curIdx + 1]
      : null;

  useEffect(() => {
    setCelebration(null);
  }, [path]);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr');
    if (!q) return SITE_ACTIVE_LESSONS;
    return SITE_ACTIVE_LESSONS.filter((item) =>
      `${item.nameTr} ${item.nameDe} ${item.groupTr} ${item.groupDe}`
        .toLocaleLowerCase('tr')
        .includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const go = (route) => {
    if (!route) return;
    sfx.playStar();
    setCelebration(null);
    onOpenChange?.(false);
    onNavigate?.(route);
  };

  const handleCompleteAndNext = () => {
    if (isLesson) markLessonCompleted(path);
    if (trail?.isLastInTopic && trail?.siblings?.length > 1) {
      sfx.playStar();
      onOpenChange?.(false);
      setCelebration(trail);
      return;
    }
    if (nextLesson) {
      go(nextLesson.route);
    }
  };

  // On HomePage, only render when Ctrl+K quick palette is opened
  if (!isLesson && !open) return null;

  return (
    <>
      {open && (
        <div
          className="sdi-backdrop"
          onClick={() => onOpenChange?.(false)}
          aria-hidden="true"
        />
      )}

      <div
        className={`sdi-wrap ${!isLesson ? 'is-centered-palette' : ''}`}
        role="navigation"
        aria-label={de ? 'Schnellnavigation' : 'Hızlı gezinme'}
      >
        {open && (
          <div
            className="sdi-sheet"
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
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && filtered.length > 0) {
                      e.preventDefault();
                      go(filtered[0].route);
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      onOpenChange?.(false);
                    }
                  }}
                  placeholder={
                    de
                      ? 'Lektion suchen und Enter drücken...'
                      : 'Ders ara ve Enter’a bas...'
                  }
                />
              </label>
              <button
                type="button"
                className="sdi-close-btn"
                onClick={() => onOpenChange?.(false)}
                aria-label={de ? 'Schließen' : 'Kapat'}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="sdi-list">
              {filtered.length === 0 ? (
                <div className="sdi-empty">
                  {de ? 'Keine Lektion gefunden.' : 'Eşleşen ders bulunamadı.'}
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = item.route === path;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`sdi-item ${isActive ? 'is-active' : ''}`}
                      onClick={() => go(item.route)}
                    >
                      <span className="sdi-item-main">
                        <span className="sdi-item-num">{idx + 1}</span>
                        <span className="sdi-item-name">
                          {de ? item.nameDe : item.nameTr}
                        </span>
                      </span>
                      <span className="sdi-item-group">
                        {de ? item.groupDe : item.groupTr}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {isLesson && (
          <div className="sdi-pill">
            <button
              type="button"
              className="sdi-btn"
              onClick={() => go('/')}
              aria-label={de ? 'Startseite (H)' : 'Anasayfa (H)'}
              title={de ? 'Startseite (H)' : 'Anasayfa (H)'}
            >
              <Home size={15} aria-hidden="true" />
            </button>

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

            {trail?.parentRoute && (
              <button
                type="button"
                className="sdi-parent-chip"
                onClick={() => go(trail.parentRoute)}
                title={de ? `Zurück zu ${trail.parentLabelDe}` : `${trail.parentLabelTr} sayfasına dön`}
              >
                <ArrowUp size={13} aria-hidden="true" />
                <span>{trail.scope === 'section' ? (de ? trail.parentLabelDe : trail.parentLabelTr) : (de ? 'Thema' : 'Konu')}</span>
              </button>
            )}

            <button
              type="button"
              className={`sdi-center ${open ? 'is-open' : ''}`}
              aria-expanded={open}
              onClick={() => onOpenChange?.(!open)}
              title={de ? 'Alle Lektionen (Ctrl+K)' : 'Tüm Dersler (Ctrl+K)'}
            >
              <span className="sdi-counter">
                {trail?.siblings?.length
                  ? `${trail.siblingIndex + 1}/${trail.siblings.length}`
                  : `${curIdx + 1}/${SITE_ACTIVE_LESSONS.length}`}
              </span>
              <span className="sdi-current-name">
                {de ? current.nameDe : current.nameTr}
              </span>
              {open ? (
                <ChevronDown size={14} aria-hidden="true" />
              ) : (
                <ChevronUp size={14} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className={`sdi-btn ${trail?.isLastInTopic && trail?.siblings?.length > 1 ? 'is-finish' : 'is-next'}`}
              disabled={!nextLesson && !(trail?.isLastInTopic && trail?.siblings?.length > 1)}
              onClick={handleCompleteAndNext}
              aria-label={
                trail?.isLastInTopic && trail?.siblings?.length > 1
                  ? (de ? 'Thema abschließen' : 'Konuyu tamamla')
                  : nextLesson
                    ? de
                      ? `Nächste: ${nextLesson.nameDe}`
                      : `Sonraki: ${nextLesson.nameTr}`
                    : de
                      ? 'Letzte Lektion'
                      : 'Son ders'
              }
              title={
                trail?.isLastInTopic && trail?.siblings?.length > 1
                  ? (de ? 'Thema abschließen' : 'Konuyu tamamla')
                  : nextLesson
                    ? de
                      ? `Abschließen & weiter: ${nextLesson.nameDe}`
                      : `Tamamla & sonraki: ${nextLesson.nameTr}`
                    : ''
              }
            >
              {trail?.isLastInTopic && trail?.siblings?.length > 1 ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <ChevronRight size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>

      {celebration && (
        <div
          className="sdi-cel-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={de ? 'Thema abgeschlossen' : 'Konu tamamlandı'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setCelebration(null);
          }}
        >
          <div className="sdi-cel-card">
            <div className="sdi-cel-icon" aria-hidden="true">
              <Sparkles size={28} />
            </div>
            <h3>
              {de
                ? `Stark! "${celebration.parentLabelDe}" abgeschlossen`
                : `Tebrikler! "${celebration.parentLabelTr}" Tamamlandı`}
            </h3>
            <p>
              {celebration.scope === 'section'
                ? (de
                    ? `Du hast alle ${celebration.siblings.length} Lektionen dieses Abschnitts gemeistert.`
                    : `Bu bölümdeki ${celebration.siblings.length} dersin tamamını başarıyla bitirdin.`)
                : (de
                    ? `Du hast alle ${celebration.siblings.length} Unterlektionen dieses Themas gemeistert.`
                    : `Bu konudaki ${celebration.siblings.length} alt dersin tamamını başarıyla bitirdin.`)}
            </p>
            <div className="sdi-cel-actions">
              {celebration.parentRoute && (
                <button
                  type="button"
                  className="sdi-cel-btn"
                  onClick={() => go(celebration.parentRoute)}
                >
                  {celebration.scope === 'section'
                    ? (de ? `← ${celebration.parentLabelDe}` : `← ${celebration.parentLabelTr}`)
                    : (de ? '← Zurück zum Thema' : '← Konuya Dön')}
                </button>
              )}
              {celebration.nextTopicRoute ? (
                <button
                  type="button"
                  className="sdi-cel-btn is-primary"
                  onClick={() => go(celebration.nextTopicRoute)}
                >
                  {de
                    ? `Nächstes Thema: ${celebration.nextTopicNameDe} →`
                    : `Sonraki Konu: ${celebration.nextTopicNameTr} →`}
                </button>
              ) : (
                <button
                  type="button"
                  className="sdi-cel-btn is-primary"
                  onClick={() => go('/')}
                >
                  {de ? 'Zur Startseite →' : 'Anasayfaya Dön →'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
