import React, { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, Gamepad2, Play } from 'lucide-react';
import { sfx } from '../../utils/audioPlayer.js';
import { getLessonActivities, getNextStepForLesson } from '../data/siteCurriculum.js';
import { getActivityEntry, markLessonCompleted, useSiteProgress } from '../utils/siteProgress.js';
import '../styles/site-lesson-bridge.css';

export default function SiteLessonActivityBridge({ path, lang = 'tr', onNavigate }) {
  const de = lang === 'de';
  const progress = useSiteProgress();
  const activities = getLessonActivities(path);
  const nextStep = getNextStepForLesson(path);
  const [slotEl, setSlotEl] = useState(null);

  useLayoutEffect(() => {
    if (typeof document === 'undefined' || !activities.length) {
      setSlotEl(null);
      return undefined;
    }

    const main = document.getElementById('site-main-content');
    const container = main?.querySelector(
      '.sf-container, .sl-container, .sr-container, .sm-container, .sp-container'
    );
    if (!container) {
      setSlotEl(null);
      return undefined;
    }

    const node = document.createElement('div');
    node.className = 'slb-slot';
    container.appendChild(node);
    setSlotEl(node);

    return () => {
      node.remove();
      setSlotEl(null);
    };
  }, [path, activities.length]);

  if (!activities.length || !slotEl) return null;

  return createPortal(
    <aside className="slb-bar" aria-label={de ? 'Passende Aktivitäten' : 'Bu dersi pekiştiren etkinlikler'}>
      <div className="slb-left">
        <div className="slb-head">
          <Gamepad2 size={16} aria-hidden="true" />
          <span>{de ? 'Mit Spielen festigen:' : 'Bu Dersi Pekiştir:'}</span>
        </div>
        <div className="slb-pills">
          {activities.map((act) => {
            const entry = getActivityEntry(act.key, progress);
            const isDone = entry.status === 'done';
            return (
              <button
                key={act.key}
                type="button"
                className={`slb-pill ${isDone ? 'is-done' : ''}`}
                onClick={() => {
                  sfx.playStar();
                  onNavigate?.(act.route);
                }}
              >
                {isDone ? (
                  <Check size={13} strokeWidth={3} aria-hidden="true" />
                ) : (
                  <Play size={12} fill="currentColor" aria-hidden="true" />
                )}
                <span>{de ? act.de : act.tr}</span>
              </button>
            );
          })}
        </div>
      </div>

      {nextStep && (
        <button
          type="button"
          className="slb-next-btn"
          onClick={() => {
            markLessonCompleted(path);
            sfx.playStar();
            onNavigate?.(nextStep.route);
          }}
        >
          <span>
            {nextStep.isNextTopic
              ? (de ? `Nächstes Thema: ${nextStep.labelDe}` : `Sonraki Konu: ${nextStep.labelTr}`)
              : (de ? `Weiter: ${nextStep.labelDe}` : `Sonraki Ders: ${nextStep.labelTr}`)}
          </span>
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      )}
    </aside>,
    slotEl
  );
}
