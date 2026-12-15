import React, { useContext, useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { stopCurrentAudio } from '../../utils/audioPlayer.js';
import { FocusContext } from './FocusNavigation.jsx';

const labels = {
  step: ['Adım', 'Schritt'],
  row: ['Satır', 'Zeile'],
  letter: ['Harf', 'Buchstabe'],
  word: ['Kelime', 'Wort'],
};

export default function LessonContentNavigation({ flow, stop, forwardLabel }) {
  const { de, blocked } = useContext(FocusContext);
  const { index, total, unit = 'step', current = index + 1, count = total, stride = 1, rowCount } = flow;
  const label = labels[unit][de ? 1 : 0];
  const first = stride > 1 ? (current - 1) * stride + 1 : current;
  const last = Math.min(rowCount ?? count, first + stride - 1);
  const position = first === last ? first : `${first}–${last}`;

  function move(next) {
    stop?.();
    stopCurrentAudio();
    flow.move(next);
  }

  useEffect(() => {
    if (unit !== 'row' || total < 2) return undefined;
    function jumpToRow(event) {
      if (blocked || event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
          event.shiftKey || document.querySelector('dialog[open], [role="dialog"]') ||
          event.target.closest?.('input, textarea, select, [contenteditable], [role="slider"]')) return;
      if (/^[1-9]$/.test(event.key) && Number(event.key) <= (rowCount ?? count)) {
        event.preventDefault();
        move(index - current + Math.ceil(Number(event.key) / stride));
      }
    }
    window.addEventListener('keydown', jumpToRow);
    return () => window.removeEventListener('keydown', jumpToRow);
  });

  if (total < 2) return null;

  return (
    <nav className="lesson-content-nav" aria-label={de ? 'Navigation im Lerninhalt' : 'Ders içi gezinme'}>
      <button type="button" disabled={index <= 0} onClick={() => move(index - 1)}
        aria-label={de ? `Zurück · ${label}` : `Önceki ${label.toLocaleLowerCase('tr')}`}>
        <ArrowLeft size={16} aria-hidden="true" />
      </button>
      <span role="status">{label} {position}/{rowCount ?? count}</span>
      <button type="button" disabled={index >= total - 1} onClick={() => move(index + 1)}
        aria-label={forwardLabel || (de ? `Weiter · ${label}` : `Sonraki ${label.toLocaleLowerCase('tr')}`)}>
        {forwardLabel && <span>{forwardLabel}</span>}
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
