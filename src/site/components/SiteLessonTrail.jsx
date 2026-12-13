import React, { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { sfx } from '../../utils/audioPlayer.js';
import { findLessonTrail } from '../data/siteCurriculum.js';
import { getTrailProgress, getLessonStatus, getTopicProgressSummary, useSiteProgress } from '../utils/siteProgress.js';
import '../styles/site-lesson-trail.css';

function shortLabel(text) {
  if (!text) return '';
  const cleaned = text.replace(/\s*\([^)]*\)/g, '').trim();
  return cleaned.length > 18 ? `${cleaned.slice(0, 16)}…` : cleaned;
}

export default function SiteLessonTrail({ path, lang = 'tr', onNavigate }) {
  const de = lang === 'de';
  const progress = useSiteProgress();
  const trail = findLessonTrail(path);
  const activeDot = React.useRef(null);
  const [slotEl, setSlotEl] = useState(null);

  useLayoutEffect(() => {
    if (typeof document === 'undefined' || !trail?.siblings || trail.siblings.length < 2) {
      setSlotEl(null);
      return undefined;
    }

    const main = document.getElementById('site-main-content');
    const header = main?.querySelector('header');
    if (!header || !header.parentElement) {
      setSlotEl(null);
      return undefined;
    }

    const container = document.createElement('div');
    container.className = 'slt-slot';
    header.insertAdjacentElement('afterend', container);
    setSlotEl(container);

    return () => {
      container.remove();
      setSlotEl(null);
    };
  }, [path, Boolean(trail?.siblings && trail.siblings.length >= 2)]);

  useLayoutEffect(() => {
    const dot = activeDot.current;
    if (!dot) return;
    const row = dot.parentElement;
    if (row.scrollWidth > row.clientWidth) row.scrollLeft = dot.offsetLeft - (row.clientWidth - dot.offsetWidth) / 2;
  }, [path, slotEl]);

  if (!trail || !trail.siblings || trail.siblings.length < 2) {
    return null;
  }

  const parentTitle = shortLabel(de ? trail.parentLabelDe : trail.parentLabelTr);
  const summary = getTrailProgress(trail, progress);
  const isDense = trail.siblings.length > 6;

  const go = (route) => {
    if (!route || route === path) return;
    sfx.playStar();
    onNavigate?.(route);
  };

  const barNode = (
    <div className="slt-bar" role="navigation" aria-label={de ? 'Lektionspfad' : 'Ders adımları'}>
      {trail.parentRoute && (
        <button
          type="button"
          className="slt-parent-btn"
          aria-label={de ? 'Zurück zu ' + trail.parentLabelDe : trail.parentLabelTr + ' listesine dön'}
          onClick={() => go(trail.parentRoute)}
          title={de ? `Zurück zu ${trail.parentLabelDe}` : `${trail.parentLabelTr} listesine dön`}
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>{parentTitle}</span>
        </button>
      )}

      <div className={`slt-dots-row ${isDense ? 'is-dense' : ''}`}>
        {trail.siblings.map((sub, i) => {
          const isActive = i === trail.siblingIndex;
          const isDone = Array.isArray(sub.subtopics) && sub.subtopics.length > 0
            ? getTopicProgressSummary(sub, progress).status === 'done'
            : getLessonStatus(sub.route, progress) === 'done';
          const fullName = de ? sub.nameDe : sub.nameTr;
          return (
            <button
              key={sub.id}
              ref={isActive ? activeDot : null}
              aria-label={(i + 1) + '. ' + fullName + (isDone ? (de ? ' · Erledigt' : ' · Tamamlandı') : '')}
              type="button"
              className={`slt-dot-item ${isActive ? 'is-active' : isDone ? 'is-done' : ''}`}
              aria-current={isActive ? 'step' : undefined}
              title={`${i + 1}. ${fullName}`}
              onClick={() => go(sub.hubRoute || sub.route)}
            >
              <span className="slt-dot-circle">
                {isDone ? <Check size={11} strokeWidth={3} aria-hidden="true" /> : i + 1}
              </span>
              {!isDense && (
                <span className="slt-dot-label">{shortLabel(fullName)}</span>
              )}
            </button>
          );
        })}
      </div>

      <span className="slt-step-badge" aria-live="polite">
        {summary.done}/{summary.total} {de ? 'fertig' : 'bitti'}
      </span>
    </div>
  );

  if (slotEl) {
    return createPortal(barNode, slotEl);
  }

  return <div className="slt-wrap">{barNode}</div>;
}
