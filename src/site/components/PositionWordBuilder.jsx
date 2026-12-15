import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownToLine } from 'lucide-react';
import { useLessonState } from '../utils/lessonState.js';
import { blend, bounds, clamp, ease, joinedGlyphScale, paths, scaleContours, transition } from '../utils/positionLabMorph.js';
import { insideRect, pointerMoved, pointInSvg } from '../../utils/pointerDrag.js';
import useFeyzulGlyphs from '../utils/useFeyzulGlyphs.js';
import outlines from '../data/positionBuilderOutlines.json';

const letters = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];
const nonJoining = new Set([...'ادذرزو']);
const limit = 7;
const initial = { items: [], separated: false };
const viewWidth = 580;
const baseline = 89;
const colors = ['sp-hl-ini', 'sp-hl-med', 'sp-hl-fin'];

function outline(letter, form, glyph) {
  const native = glyph?.(letter, form);
  return native?.body.length ? native : outlines[letter][form];
}

function isolated(item, glyph) {
  return { ...outline(item.letter, 0, glyph), id: item.id, color: colors[item.id % colors.length] };
}

function layout({ items, separated }, localGlyph) {
  const glyphs = items.map((item, index) => {
    const solo = isolated(item, localGlyph);
    if (separated) return solo;

    const before = items[index - 1]?.letter;
    const after = items[index + 1]?.letter;
    const joinsBefore = Boolean(before && !nonJoining.has(before));
    const joinsAfter = Boolean(after && !nonJoining.has(item.letter));
    if (item.letter === 'ل' && after === 'ا') {
      return { ...solo, ...outline('لا', Number(joinsBefore), localGlyph) };
    }
    if (item.letter === 'ا' && before === 'ل') {
      return { ...solo, advance: 0, body: [] };
    }
    const form = Number(joinsBefore) + 2 * Number(joinsAfter);
    return { ...solo, ...outline(item.letter, form, localGlyph) };
  });

  const gap = separated ? 16 : 0;
  const width = glyphs.reduce((sum, glyph) => sum + glyph.advance, 0)
    + Math.max(0, glyphs.length - 1) * gap;
  const scale = Math.min(1, (viewWidth - 80) / Math.max(1, width)) * (separated ? 1 : joinedGlyphScale);
  let right = (viewWidth + width * scale) / 2;
  return glyphs.map((glyph) => {
    right -= glyph.advance * scale;
    const result = {
      ...glyph, x: right, y: baseline,
      body: scaleContours(glyph.body, scale),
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
  const localGlyph = useFeyzulGlyphs();
  const [{ word, history, serial }, save] = useLessonState('wordBuilder', () => ({
    word: initial, history: [], serial: 0,
  }));
  const [preview, setPreview] = useState(null);
  const [pointer, setPointer] = useState(null);
  const board = useRef(null);
  const svg = useRef(null);
  const gesture = useRef(null);
  const frame = useRef(null);
  const scrollFrame = useRef(null);
  const pictured = useRef(null);
  const current = preview ?? layout(word, localGlyph);

  function stopAnimation() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
  }, []);

  function motionAllowed() {
    return effects !== false && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function render(scene) {
    pictured.current = scene;
    setPreview(scene);
  }

  function animate(next, start = pictured.current ?? layout(word, localGlyph), nextSerial = serial, previous = [...history, word]) {
    stopAnimation();
    save({ word: next, history: previous, serial: nextSerial });
    if (!motionAllowed()) {
      render(null);
      return;
    }

    const plan = buildTransition(start, layout(next, localGlyph));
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
    const from = layout(word, localGlyph);
    const to = layout({ ...word, items: [...word.items, item] }, localGlyph);
    const incoming = isolated(item, localGlyph);
    const plan = buildTransition([...from, {
      ...incoming,
      body: scaleContours(incoming.body, word.separated ? 1 : joinedGlyphScale),
      x: 0,
      y: 0,
    }], to);
    gesture.current = {
      id: event.pointerId, item, plan, from, to,
      origin: { x: event.clientX, y: event.clientY }, moved: false,
      scroller: board.current.closest('.lesson-content-card'),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function isOverBoard(client, scroller) {
    const rect = board.current.getBoundingClientRect();
    const clip = scroller.getBoundingClientRect();
    return insideRect(client, rect.left, Math.max(rect.top, clip.top), rect.right, Math.min(rect.bottom, clip.bottom));
  }

  function updateDrag(drag, client) {
    drag.client = client;
    const inside = isOverBoard(client, drag.scroller);
    setPointer({ ...client, letter: drag.item.letter, inside });
    if (!inside) {
      render(null);
      return;
    }

    const local = pointInSvg(svg.current, client);
    if (!local) return;
    const target = drag.to.at(-1);
    const [left, top, right, bottom] = bounds(target.body);
    const distance = Math.hypot(target.x + (left + right) / 2 - local.x, target.y + (top + bottom) / 2 - local.y);
    const progress = motionAllowed() ? ease(clamp(1 - distance / 140)) : 0;
    const scene = interpolate(drag.plan, progress);
    const held = scene.at(-1);
    if (!target.body.length) held.body = drag.plan.at(-1).from.body;
    const [heldLeft, heldTop, heldRight, heldBottom] = bounds(held.body);
    held.x = local.x - (heldLeft + heldRight) / 2;
    held.y = local.y - (heldTop + heldBottom) / 2;
    render(scene);
  }

  function scrollDuringDrag() {
    scrollFrame.current = null;
    const drag = gesture.current;
    if (!drag?.moved) return;
    const { scroller, client } = drag;
    const rect = scroller.getBoundingClientRect();
    const edge = Math.min(48, rect.height / 4);
    const proximity = clamp(1 - (rect.bottom - client.y) / edge) - clamp(1 - (client.y - rect.top) / edge);
    const previous = scroller.scrollTop;
    scroller.scrollTop += Math.round(proximity * 14);
    if (scroller.scrollTop !== previous) updateDrag(drag, client);
    scrollFrame.current = requestAnimationFrame(scrollDuringDrag);
  }

  function moveDrag(event) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const client = { x: event.clientX, y: event.clientY };
    if (!drag.moved && !pointerMoved(drag.origin, client)) return;
    drag.moved = true;
    updateDrag(drag, client);
    if (scrollFrame.current === null) scrollFrame.current = requestAnimationFrame(scrollDuringDrag);
  }

  function finishDrag(event, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const client = { x: event.clientX, y: event.clientY };
    const moved = drag.moved || pointerMoved(drag.origin, client);
    const accepted = !cancelled && (!moved || isOverBoard(client, drag.scroller));
    if (accepted && moved) updateDrag(drag, client);
    gesture.current = null;
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = null;
    setPointer(null);
    if (!accepted) {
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
      {pointer && !pointer.inside && createPortal(
        <span className="sp-builder-ghost font-quran" lang="ar" aria-hidden="true" style={{ left: pointer.x, top: pointer.y }}>
          {pointer.letter}
        </span>,
        board.current.closest('.site-app'),
      )}
    </div>
  );
}
