import React, { createContext, useContext, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Gamepad2, Home } from 'lucide-react';
import { navigate } from '../../utils/navigation.js';
import { stopCurrentAudio } from '../../utils/audioPlayer.js';
import { getLessonActivities, SITE_ACTIVE_LESSONS } from '../data/siteCurriculum.js';
import { useLessonState } from '../utils/lessonState.js';
import { lessonFlow } from '../utils/focusFlow.js';
import { loadSiteProgress, markLessonCompleted } from '../utils/siteProgress.js';
import '../styles/site-focus.css';

export const FocusContext = createContext(null);
export const focusLessons = SITE_ACTIVE_LESSONS.filter(lesson => lesson.sectionId === 1);

export function useFocusSteps(options) {
  const { stride = 1, rows = 0 } = options;
  const flow = lessonFlow({ ...options, rows: Math.ceil(rows / stride) });
  const initial = flow.position(0);
  const [step, setStep] = useLessonState('step', initial.step);
  const [row, setActiveRow] = useLessonState('activeRow', initial.activeRow * stride);
  const page = Math.floor(row / stride);
  const activeRow = page * stride;

  function move(index) {
    const next = flow.position(index);
    if (window.scrollY) window.scrollTo(0, 0);
    setStep(next.step);
    setActiveRow(next.activeRow * stride);
  }

  const progress = flow.progress(step, page);
  if (stride > 1 && progress.unit === 'row') {
    progress.stride = stride;
    progress.rowCount = rows;
  }
  return { step, activeRow, flow: { ...progress, move } };
}

export function useRowSelection(rows, activeRow, viewMode, stride = 1) {
  const [selected, setSelected] = React.useState(null);
  const row = rows[activeRow];
  const visible = selected && (viewMode === 'all' || rows.slice(activeRow, activeRow + stride).some(items => items.includes(selected)));
  return [visible ? selected : row.find(item => item && !item.placeholder), setSelected];
}

export default function FocusNavigation({ stop = stopCurrentAudio, steps }) {
  const { index, de, blocked, openActivities, onComplete, justCompleted } = useContext(FocusContext);
  const dialog = useRef(null);
  const lesson = focusLessons[index];
  const previous = focusLessons[index - 1];
  const next = focusLessons[index + 1];
  const hasActivities = getLessonActivities(lesson.route).length > 0;
  const [missing, setMissing] = React.useState(null);
  const home = de ? 'Startseite' : 'Ana sayfa';
  const previousStep = steps?.labels[steps.index - 1];
  const nextStep = steps?.labels[steps.index + 1];

  function change(delta) {
    stop();
    if (delta < 0 ? previousStep : nextStep) {
      steps.move(steps.index + delta);
      return;
    }
    if (delta < 0) {
      if (previous) navigate(previous.route);
      return;
    }
    markLessonCompleted(lesson.route);
    if (next) {
      onComplete(next.route);
      navigate(next.route);
      return;
    }
    const { lessons } = loadSiteProgress();
    setMissing(focusLessons.find(item => item !== lesson && lessons[item.route]?.status !== 'done'));
    dialog.current.showModal();
  }

  useEffect(() => {
    function handleKey(event) {
      if (blocked || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey ||
          event.shiftKey || document.querySelector('dialog[open], [role="dialog"]') ||
          event.target.closest?.('input, textarea, select, [contenteditable], [role="slider"]')) return;
      if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        change(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const finish = next ? (de ? 'Abschließen' : 'Bitir ve ilerle') : (de ? 'Beenden' : 'Bölümü bitir');
  const activityLabel = de ? 'Aktivitäten zur Lektion' : 'Ders etkinlikleri';
  return (
    <>
      {!blocked && (
        <nav className="sdi-wrap focus-nav" aria-label={de ? 'Lektionsnavigation' : 'Ders gezinmesi'}>
          {justCompleted && (
            <span className="focus-toast" role="status">
              ✓ {de ? 'Lektion abgeschlossen' : 'Ders tamamlandı'}
            </span>
          )}
          <div className="sdi-pill focus-bar">
            <button aria-label={home} title={home} onClick={() => { stop(); navigate('/'); }}><Home /></button>
            <button disabled={!previous && !previousStep} onClick={() => change(-1)}
              aria-label={previousStep ? (de ? `Zurück: ${previousStep}` : `Önceki görünüm: ${previousStep}`) : (de ? 'Vorherige Lektion' : 'Önceki ders')}
              title={previousStep ?? (previous && (de ? previous.nameDe : previous.nameTr))}>
              <ArrowLeft /><span>{previousStep ? (de ? 'Zurück' : 'Önceki') : (de ? 'Zurück' : 'Önceki ders')}</span>
            </button>
            {hasActivities && (
              <button type="button" className="focus-games" aria-haspopup="dialog"
                aria-label={activityLabel} title={activityLabel}
                onClick={() => { stop(); openActivities(); }}>
                <Gamepad2 aria-hidden="true" />
              </button>
            )}
            <button className="focus-primary" onClick={() => change(1)}
              title={nextStep ?? (next && (de ? next.nameDe : next.nameTr))}>
              {nextStep ?? finish} <ArrowRight />
            </button>
          </div>
        </nav>
      )}
      <dialog ref={dialog} className="focus-result" aria-labelledby="focus-title">
        <h2 id="focus-title">{missing ? (de ? 'Offene Lektionen' : 'Eksik derslerin var')
          : (de ? 'Abschnitt geschafft' : 'Bölüm tamamlandı')}</h2>
        <button className="focus-primary" onClick={() => navigate(missing?.route || '/')}>
          {missing ? (de ? missing.nameDe : missing.nameTr) : home} <ArrowRight />
        </button>
        <button onClick={() => dialog.current.close()}>{de ? 'Hier bleiben' : 'Derste kal'}</button>
      </dialog>
    </>
  );
}
