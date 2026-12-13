import React from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { sfx } from '../../utils/audioPlayer.js';
import { findLessonTrail } from '../data/siteCurriculum.js';
import { getLessonStatus, getTopicProgressSummary, useSiteProgress } from '../utils/siteProgress.js';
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

  if (!trail || !trail.siblings || trail.siblings.length < 2) {
    return null;
  }

  const parentTitle = shortLabel(de ? trail.parentLabelDe : trail.parentLabelTr);
  const isDense = trail.siblings.length > 6;

  const go = (route) => {
    if (!route || route === path) return;
    sfx.playStar();
    onNavigate?.(route);
  };

  return (
    <div className="slt-wrap" role="navigation" aria-label={de ? 'Lektionspfad' : 'Ders adımları'}>
      <div className="slt-bar">
        {trail.parentRoute && (
          <button
            type="button"
            className="slt-parent-btn"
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
          {trail.siblingIndex + 1}/{trail.siblings.length}
        </span>
      </div>
    </div>
  );
}
