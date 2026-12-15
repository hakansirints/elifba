import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { useLessonState } from '../utils/lessonState.js';
import { blend, clamp, ease, paths, transition } from '../utils/positionLabMorph.js';
import outlines from '../data/positionBuilderOutlines.json';

const letters = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];
const nonJoining = new Set([...'ادذرزو']);
const limit = 7;
const initial = { items: [], separated: false };
const viewWidth = 580;
const baseline = 89;
const colors = ['sp-hl-ini', 'sp-hl-med', 'sp-hl-fin'];

function isolated(item) {
  return { ...outlines[item.letter][0], id: item.id, color: colors[item.id % colors.length] };
}

function layout({ items, separated }) {
  const glyphs = items.map((item, index) => {
    const solo = isolated(item);
    if (separated) return solo;

    const before = items[index - 1]?.letter;
    const after = items[index + 1]?.letter;
    const joinsBefore = Boolean(before && !nonJoining.has(before));
    const joinsAfter = Boolean(after && !nonJoining.has(item.letter));
    if (item.letter === 'ل' && after === 'ا') {
      return { ...solo, ...outlines['لا'][Number(joinsBefore)] };
    }
    if (item.letter === 'ا' && before === 'ل') {
      return { ...solo, advance: 0, body: [] };
    }
    const form = Number(joinsBefore) + 2 * Number(joinsAfter);
    return { ...solo, ...outlines[item.letter][form] };
  });

  const gap = separated ? 16 : 0;
  const width = glyphs.reduce((sum, glyph) => sum + glyph.advance, 0)
    + Math.max(0, glyphs.length - 1) * gap;
  const scale = Math.min(1, (viewWidth - 80) / Math.max(1, width));
  let right = (viewWidth + width * scale) / 2;
  return glyphs.map((glyph) => {
    right -= glyph.advance * scale;
    const result = {
      ...glyph, x: right, y: baseline,
      body: glyph.body.map((contour) => contour.map((coordinate) => coordinate * scale)),
    };
    right -= gap * scale;
    return result;
  });
}

function buildTransition(from, to) {
  const ids = [...new Set([...from, ...to].map((glyph) => glyph.id))];
  const pairs = ids.map((id) => {
    const start = from.find((glyph) => glyph.id === id);
    const end = to.find((glyph) => glyph.id === id);
    return [
      start ?? { ...end, body: [], y: end.y - 36 },
      end ?? { ...start, body: [], y: start.y + 28 },
    ];
  });
  return transition(pairs.map(([start]) => start), pairs.map(([, end]) => end));
}

function interpolate(plan, progress) {
  return blend(plan, progress).map((glyph, index) => ({
    ...glyph,
    id: plan[index].to.id,
    color: plan[index].to.color,
  }));
}

export default function PositionWordBuilder({ lang, effects }) {
  const de = lang === 'de';
  const [{ word, history, serial }, save] = useLessonState('wordBuilder', () => ({
    word: initial, history: [], serial: 0,
  }));
  const [preview, setPreview] = useState(null);
  const [pointer, setPointer] = useState(null);
  const board = useRef(null);
  const svg = useRef(null);
  const gesture = useRef(null);
  const frame = useRef(null);
  const pictured = useRef(null);
  const current = preview ?? layout(word);

  function stopAnimation() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  function motionAllowed() {
    return effects !== false && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function render(scene) {
    pictured.current = scene;
    setPreview(scene);
  }

  function animate(next, start = pictured.current ?? layout(word), nextSerial = serial, previous = [...history, word]) {
    stopAnimation();
    save({ word: next, history: previous, serial: nextSerial });
    if (!motionAllowed()) {
      render(null);
      return;
    }

    const plan = buildTransition(start, layout(next));
    render(start);
    let started;
    const tick = (now) => {
      started ??= now;
      const progress = clamp((now - started) / 550);
      if (progress === 1) {
        frame.current = null;
        render(null);
        return;
      }
      render(interpolate(plan, ease(progress)));
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  function append(item, start) {
    if (word.items.length === limit) return;
    animate({ ...word, items: [...word.items, item] }, start, item.id);
  }

  function startDrag(event, letter) {
    if (event.button !== 0 || !event.isPrimary || gesture.current || word.items.length === limit) return;
    stopAnimation();
    render(null);
    const item = { id: serial + 1, letter };
    const from = layout(word);
    const to = layout({ ...word, items: [...word.items, item] });
    const plan = buildTransition([...from, { ...isolated(item), x: 0, y: 0 }], to);
    gesture.current = {
      id: event.pointerId, item, plan, from, to,
      origin: { x: event.clientX, y: event.clientY }, moved: false, inside: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const { clientX: x, clientY: y } = event;
    if (!drag.moved && Math.hypot(x - drag.origin.x, y - drag.origin.y) < 6) return;
    drag.moved = true;
    const rect = board.current.getBoundingClientRect();
    drag.inside = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    setPointer({ x, y, letter: drag.item.letter, inside: drag.inside });
    if (!drag.inside) {
      render(null);
      return;
    }

    const matrix = svg.current.getScreenCTM();
    if (!matrix) return;
    const point = svg.current.createSVGPoint();
    point.x = x;
    point.y = y;
    const local = point.matrixTransform(matrix.inverse());
    const incoming = drag.plan.at(-1).from;
    incoming.x = Math.min(518, Math.max(10, local.x - 15));
    incoming.y = Math.min(104, Math.max(56, local.y + 12));
    const target = drag.to.at(-1);
    const progress = ease(clamp(1 - Math.hypot(target.x - incoming.x, target.y - incoming.y) / 140));
    render(interpolate(drag.plan, motionAllowed() ? progress : Number(progress >= 0.7)));
  }

  function finishDrag(event, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    setPointer(null);
    if (cancelled || (drag.moved && !drag.inside)) {
      render(null);
      return;
    }
    append(drag.item, pictured.current ?? drag.from);
  }

  function undo() {
    if (!history.length) return;
    animate(history.at(-1), undefined, serial, history.slice(0, -1));
  }

  const atLimit = word.items.length === limit;
  const wordText = word.items.map((item) => item.letter).join('');
  const visibleGlyph = current.some((glyph) => glyph.body.length);

  return (
    <div className="sp-builder">
      <div
        className="sp-builder-palette"
        dir="rtl"
        role="group"
        aria-label={de ? 'Arabisches Alphabet' : 'Arap alfabesi'}
        onPointerMove={moveDrag}
        onPointerUp={(event) => finishDrag(event)}
        onPointerCancel={(event) => finishDrag(event, true)}
        onLostPointerCapture={(event) => finishDrag(event, true)}
      >
        {letters.map((letter) => (
          <button
            type="button"
            className={`sp-builder-letter font-quran ${nonJoining.has(letter) ? 'is-nonjoining' : ''}`}
            key={letter}
            lang="ar"
            aria-disabled={atLimit}
            aria-label={de ? `${letter} hinzufügen` : `${letter} harfini ekle`}
            onPointerDown={(event) => startDrag(event, letter)}
            onClick={(event) => {
              if (event.detail === 0) append({ id: serial + 1, letter });
            }}
          >
            {letter}
          </button>
        ))}
      </div>
      <div className="sp-builder-tools">
        <h3>{de ? 'Dein Wort' : 'Kelimen'}</h3>
        <div className="sp-builder-actions">
          <button type="button" className="sp-builder-action" onClick={undo} disabled={!history.length}>
            {de ? 'Rückgängig' : 'Geri al'}
          </button>
          <button type="button" className="sp-builder-action" onClick={() => animate(initial)} disabled={!word.items.length}>
            {de ? 'Leeren' : 'Temizle'}
          </button>
          <button type="button" className="sp-lab-switch-btn" onClick={() => animate({ ...word, separated: !word.separated })} disabled={word.items.length < 2}>
            {word.separated ? (de ? 'Alle verbinden' : 'Tümünü birleştir') : (de ? 'Alle trennen' : 'Tümünü ayır')}
          </button>
        </div>
      </div>
      <div ref={board} className={`sp-builder-board ${pointer?.inside ? 'is-drop-target' : ''}`}>
        <svg ref={svg} viewBox="0 0 580 135" aria-hidden="true">
          <line className="sp-lab-baseline" x1="25" x2="555" y1={baseline} y2={baseline} />
          {current.map((glyph) => (
            <path
              key={glyph.id}
              className={glyph.color}
              transform={`translate(${glyph.x} ${glyph.y})`}
              d={paths(glyph.body)}
            />
          ))}
        </svg>
        {!visibleGlyph && (
          <span className="sp-builder-empty">
            <ArrowDownToLine size={17} aria-hidden="true" />
            {de ? 'Ziehe einen Buchstaben hierher' : 'Harfi buraya sürükle'}
          </span>
        )}
      </div>
      <span className="sp-builder-status" role="status">
        <bdi lang="ar">{wordText}</bdi>
        {atLimit && (de ? ' Bis zu sieben Buchstaben.' : ' En fazla yedi harf eklenebilir.')}
      </span>
      {pointer && !pointer.inside && (
        <span className="sp-builder-ghost font-quran" lang="ar" aria-hidden="true" style={{ left: pointer.x, top: pointer.y }}>
          {pointer.letter}
        </span>
      )}
    </div>
  );
}
