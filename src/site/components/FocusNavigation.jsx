import React, { createContext, useContext, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Home } from 'lucide-react';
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
  const flow = lessonFlow(options);
  const initial = flow.position(history.state?.focusEnd ? flow.total - 1 : 0);
  const [step, setStep] = useLessonState('step', initial.step);
  const [activeRow, setActiveRow] = useLessonState('activeRow', initial.activeRow);

  function move(index) {
    const next = flow.position(index);
    setStep(next.step);
    setActiveRow(next.activeRow);
  }

  return { step, activeRow, flow: { ...flow.progress(step, activeRow), move } };
}

export function useRowSelection(rows, activeRow, viewMode) {
  const [selected, setSelected] = React.useState(null);
  const row = rows[activeRow];
  const visible = selected && (viewMode === 'all' || row.includes(selected));
  return [visible ? selected : row.find(item => item && !item.placeholder), setSelected];
}

const units = {
  step: ['Adım', 'Schritt'], row: ['Satır', 'Zeile'],
  letter: ['Harf', 'Buchstabe'], word: ['Kelime', 'Wort'], lesson: ['Ders', 'Lektion'],
};

export default function FocusNavigation({ flow, stop = stopCurrentAudio }) {
  const { index, de, blocked, onNavigate } = useContext(FocusContext);
  const dialog = useRef(null);
  const lesson = focusLessons[index];
  const previous = focusLessons[index - 1];
  const next = focusLessons[index + 1];
  const activities = getLessonActivities(lesson.route).filter(item => item.active !== false);
  const { index: at = 0, total = 1, unit = 'lesson', current = at + 1, count = total } = flow || {};
  const single = total === 1;
  const last = at === total - 1;
  const canBack = at > 0 || Boolean(previous);
  const [missing, setMissing] = React.useState(null);
  const home = de ? 'Startseite' : 'Ana sayfa';

  function change(delta) {
    stop();
    if (delta < 0 && !at) {
      if (previous) navigate(previous.route, { state: { focusEnd: true } });
      return;
    }
    if (delta < 0 || !last) {
      flow.move(at + delta);
      return;
    }
    markLessonCompleted(lesson.route);
    if (!next) {
      const { lessons } = loadSiteProgress();
      setMissing(focusLessons.find(item => item !== lesson && lessons[item.route]?.status !== 'done'));
    }
    if (!next || activities.length) dialog.current.showModal();
    else navigate(next.route);
  }

  useEffect(() => {
    function handleKey(event) {
      if (blocked || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey ||
          event.shiftKey || document.querySelector('dialog[open], [role="dialog"]') ||
          event.target.closest?.('input, textarea, select, [contenteditable], [role="slider"]')) return;
      if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        change(event.key === 'ArrowLeft' ? -1 : 1);
      } else if (unit === 'row' && /^[1-9]$/.test(event.key) && Number(event.key) <= count) {
        stop();
        flow.move(at - current + Number(event.key));
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const finish = next ? (de ? 'Abschließen' : 'Bitir ve ilerle') : (de ? 'Beenden' : 'Bölümü bitir');
  const target = next || missing;
  return (
    <>
      {!blocked && (
        <nav className="sdi-wrap focus-nav" aria-label={de ? 'Lektionsnavigation' : 'Ders gezinmesi'}>
          <div className="sdi-pill focus-bar">
            <button aria-label={home} title={home} onClick={() => { stop(); navigate('/'); }}><Home /></button>
            <button disabled={!canBack} onClick={() => change(-1)} aria-label={de ? 'Zurück' : 'Önceki'}>
              <ArrowLeft /><span>{de ? 'Zurück' : 'Önceki'}</span>
            </button>
            <div className="focus-count" aria-live="polite">
              {units[single ? 'lesson' : unit][de ? 1 : 0]} {single ? index + 1 : current}/{single ? focusLessons.length : count}
              <progress max={single ? focusLessons.length : total} value={single ? index + 1 : at + 1} />
            </div>
            <button className="focus-primary" onClick={() => change(1)}>
              {last ? finish : de ? 'Weiter' : 'İleri'} <ArrowRight />
            </button>
          </div>
        </nav>
      )}
      <dialog ref={dialog} className="focus-result" aria-labelledby="focus-title">
        <h2 id="focus-title">{next ? (de ? 'Lektion geschafft' : 'Ders tamamlandı')
          : missing ? (de ? 'Offene Lektionen' : 'Eksik derslerin var')
          : (de ? 'Abschnitt geschafft' : 'Bölüm tamamlandı')}</h2>
        <button className="focus-primary" onClick={() => navigate(target?.route || '/')}>
          {target ? (de ? target.nameDe : target.nameTr) : home} <ArrowRight />
        </button>
        {activities.map(item => (
          <button key={item.route} onClick={() => onNavigate(item.route)}>{de ? item.de : item.tr}</button>
        ))}
        <button onClick={() => dialog.current.close()}>{de ? 'Hier bleiben' : 'Derste kal'}</button>
      </dialog>
    </>
  );
}
