import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home,
  Search,
  X,
} from 'lucide-react';
import { sfx } from '../../utils/audioPlayer.js';
import { SITE_ACTIVE_LESSONS } from '../data/siteCurriculum.js';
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

  const curIdx = useMemo(
    () => SITE_ACTIVE_LESSONS.findIndex((l) => l.route === path),
    [path]
  );

  const isLesson = curIdx >= 0;
  const current = isLesson ? SITE_ACTIVE_LESSONS[curIdx] : null;
  const prevLesson = curIdx > 0 ? SITE_ACTIVE_LESSONS[curIdx - 1] : null;
  const nextLesson =
    curIdx >= 0 && curIdx < SITE_ACTIVE_LESSONS.length - 1
      ? SITE_ACTIVE_LESSONS[curIdx + 1]
      : null;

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
    onOpenChange?.(false);
    onNavigate?.(route);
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

            <button
              type="button"
              className={`sdi-center ${open ? 'is-open' : ''}`}
              aria-expanded={open}
              onClick={() => onOpenChange?.(!open)}
              title={de ? 'Alle Lektionen (Ctrl+K)' : 'Tüm Dersler (Ctrl+K)'}
            >
              <span className="sdi-counter">
                {curIdx + 1}/{SITE_ACTIVE_LESSONS.length}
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
              className="sdi-btn"
              disabled={!nextLesson}
              onClick={() => go(nextLesson?.route)}
              aria-label={
                nextLesson
                  ? de
                    ? `Nächste: ${nextLesson.nameDe}`
                    : `Sonraki: ${nextLesson.nameTr}`
                  : de
                    ? 'Letzte Lektion'
                    : 'Son ders'
              }
              title={
                nextLesson
                  ? de
                    ? `Nächste: ${nextLesson.nameDe}`
                    : `Sonraki: ${nextLesson.nameTr}`
                  : ''
              }
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
