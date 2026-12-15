import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Magnet, Sparkles } from 'lucide-react';
import { LessonHeading } from './LessonLayout.jsx';
import outlines from '../data/positionLabOutlines.json';
import { blend, bounds, clamp, ease, joinedGlyphScale, paths, scaleContours, transition } from '../utils/positionLabMorph.js';
import useFeyzulGlyphs from '../utils/useFeyzulGlyphs.js';
import { insideRect, pointerMoved, pointInSvg } from '../../utils/pointerDrag.js';

const slotOffset = 18;
const slotTop = 156 + slotOffset;
const slotWidth = 94;
const slotHeight = 130;
const viewBox = { left: 102, top: 0, width: 416, height: 292 + slotOffset };
const wordCenter = viewBox.left + viewBox.width / 2;
const wordBaseline = 102;
const joinZone = { x: 128, y: 2, width: 364, height: 162 };
const tones = ['sp-hl-ini', 'sp-hl-med', 'sp-hl-fin'];
const nonJoining = new Set([...'ادذرزو']);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const contains = (mask, index) => Boolean(mask & (1 << index));
const placedOutlines = Object.fromEntries(Object.entries(outlines).map(([id, states]) => [
  id,
  states.map((letters, mask) => letters.map((letter, index) => {
    if (!contains(mask, index)) return { ...letter, y: letter.y + slotOffset };

    return {
      ...letter,
      x: wordCenter + (letter.x - wordCenter) * joinedGlyphScale,
      y: wordBaseline + (letter.y - wordBaseline) * joinedGlyphScale,
      body: scaleContours(letter.body, joinedGlyphScale),
      marks: scaleContours(letter.marks, joinedGlyphScale),
    };
  })),
]));

function localOutlines(word, glyph) {
  const clusters = word.joined.match(/\P{M}\p{M}*/gu);
  if (clusters?.length !== word.parts.length) return null;
  const stored = placedOutlines[word.id];

  const singles = word.parts.map(({ c }, index) => {
    const shape = glyph(c);
    const [left, top, right, bottom] = bounds(shape.body);
    const scale = Math.min(1, 76 / (right - left), 108 / (bottom - top));
    return {
      ...shape,
      x: stored[0][index].x - (left + right) * scale / 2,
      y: slotTop + slotHeight / 2 - (top + bottom) * scale / 2,
      body: scaleContours(shape.body, scale),
    };
  });

  const states = stored.map((_, mask) => {
    let advance = 0;
    const active = [];
    for (let index = 0; index < clusters.length; index++) {
      if (!contains(mask, index)) continue;
      const joinsBefore = index > 0 && contains(mask, index - 1) && !nonJoining.has(word.parts[index - 1].c);
      const joinsAfter = contains(mask, index + 1) && !nonJoining.has(word.parts[index].c);
      const shape = glyph(clusters[index], Number(joinsBefore) + 2 * Number(joinsAfter));
      if (active.length && !joinsBefore) advance += 12;
      advance += shape.advance;
      active.push({ index, shape, right: advance, limits: bounds(shape.body) });
    }

    const scale = active.reduce((value, { right, limits: [left, top, end, bottom] }) => {
      const extent = Math.max(Math.abs(advance / 2 - right + left), Math.abs(advance / 2 - right + end));
      return Math.min(value, 160 / Math.max(1, extent), 94 / Math.max(1, -top), 54 / Math.max(1, bottom));
    }, joinedGlyphScale);
    const result = [...singles];
    for (const { index, shape, right } of active) {
      result[index] = {
        ...shape,
        x: wordCenter + (advance / 2 - right) * scale,
        y: wordBaseline,
        body: scaleContours(shape.body, scale),
      };
    }
    return result;
  });
  return states.every((letters) => letters.every((letter) => letter.body.length)) ? states : null;
}

export default function PositionWordLab({ word, mask, onChange, lang, effects, children }) {
  const de = lang === 'de';
  const all = (1 << word.parts.length) - 1;
  const glyph = useFeyzulGlyphs();
  const local = useMemo(() => glyph && localOutlines(word, glyph), [word, glyph]);
  const states = local || placedOutlines[word.id];
  const scene = states[mask];
  const svgRef = useRef(null);
  const gesture = useRef(null);
  const frame = useRef(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState('');
  const current = preview?.scene ?? scene;
  const busy = Boolean(preview?.animating);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  function motionAllowed() {
    return effects !== false && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function animate(next, start, label, active = -1) {
    gesture.current = null;
    const finish = () => {
      frame.current = null;
      onChange(next);
      setPreview(null);
      setMessage(label);
    };
    if (!motionAllowed()) {
      finish();
      return;
    }

    const plan = transition(start, states[next]);
    let started;
    const duration = active === -1 ? 680 : 480;
    setPreview({ scene: start, active, animating: true });
    const tick = (now) => {
      started ??= now;
      const progress = clamp((now - started) / duration);
      if (progress === 1) {
        finish();
        return;
      }
      setPreview({ scene: blend(plan, ease(progress)), active, animating: true });
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  function describe(next, index) {
    if (next === all) return de ? 'Alle Buchstaben sind an ihrem Platz.' : 'Bütün harfler yerinde.';
    if (next === 0) return de ? 'Alle Buchstaben stehen einzeln.' : 'Bütün harfler ayrıldı.';
    if (contains(next, index)) return de ? 'Buchstabe eingesetzt.' : 'Harf yerine döndü.';
    return de ? 'Buchstabe getrennt.' : 'Harf ayrıldı.';
  }

  function startDrag(event, index) {
    if (event.button !== 0 || !event.isPrimary || busy || gesture.current) return;
    const origin = { x: event.clientX, y: event.clientY };
    const start = pointInSvg(svgRef.current, origin);
    if (!start) return;
    const next = mask ^ (1 << index);
    const from = scene[index];
    const to = states[next][index];
    gesture.current = {
      index, pointerId: event.pointerId, origin, start, next,
      from, to, draggingOut: contains(mask, index),
      scene, plan: transition(scene, states[next]), moved: false, ready: false,
    };
    svgRef.current.setPointerCapture(event.pointerId);
    setPreview({ scene, active: index, dragging: true, joining: !contains(mask, index) });
  }

  function updateDrag(drag, client) {
    if (!drag.moved && !pointerMoved(drag.origin, client)) return;
    const point = pointInSvg(svgRef.current, client);
    if (!point) return;
    drag.moved = true;
    const held = {
      x: drag.from.x + point.x - drag.start.x,
      y: drag.from.y + point.y - drag.start.y,
    };
    const slot = placedOutlines[word.id][0][drag.index].x;
    drag.ready = drag.draggingOut
      ? insideRect(point, slot - slotWidth / 2 - 8, slotTop - 8, slot + slotWidth / 2 + 8, slotTop + slotHeight + 8)
      : insideRect(point, joinZone.x - 8, joinZone.y - 8, joinZone.x + joinZone.width + 8, joinZone.y + joinZone.height + 8);
    const progress = drag.draggingOut
      ? clamp((distance(held, drag.from) - 8) / 98)
      : clamp(1 - (distance(held, drag.to) - 18) / 132);
    const shapeProgress = motionAllowed() ? ease(progress) : Number(progress >= 0.7);
    drag.scene = blend(drag.plan, shapeProgress, drag.index, held);
  }

  function moveDrag(event) {
    const drag = gesture.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    updateDrag(drag, { x: event.clientX, y: event.clientY });
    if (drag.moved) setPreview({ scene: drag.scene, active: drag.index, dragging: true, joining: !drag.draggingOut, ready: drag.ready });
  }

  function finishDrag(event, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!cancelled) updateDrag(drag, { x: event.clientX, y: event.clientY });
    const accepted = !cancelled && (!drag.moved || drag.ready);
    const label = accepted
      ? describe(drag.next, drag.index)
      : de ? 'Buchstabe zurückgesetzt.' : 'Harf başlangıç konumuna döndü.';
    animate(accepted ? drag.next : mask, drag.scene, label, drag.index);
  }

  function keyboardToggle(event, index) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (event.repeat || busy || gesture.current) return;
    const next = mask ^ (1 << index);
    animate(next, scene, describe(next, index), index);
  }

  function toggleAll() {
    if (busy || gesture.current) return;
    const next = mask === all ? 0 : all;
    animate(next, scene, describe(next));
  }

  const label = mask === all
    ? (de ? 'Alle trennen' : 'Tümünü ayır')
    : (de ? 'Alle verbinden' : 'Tümünü birleştir');

  return (
    <div className="sp-lab-stage">
      <div className="sp-lab-toolbar">
        <LessonHeading
          as="h2"
          title={de ? 'Im Wort' : 'Kelimede Gör'}
          description={de
            ? 'Ziehe die Buchstaben nach oben, um das Wort zu bilden.'
            : 'Kelimeyi oluşturmak için harfleri yukarı taşı.'}
        />
        <button type="button" className="sp-lab-switch-btn" onClick={toggleAll} aria-disabled={busy}>
          {mask === all ? <Sparkles size={15} aria-hidden="true" /> : <Magnet size={15} aria-hidden="true" />}
          {label}
        </button>
      </div>
      {children}
      <div className="sp-lab-board">
        <div className="sp-lab-band">{de ? 'Hier verbinden' : 'Burada birleştir'}</div>
        <svg
          ref={svgRef}
          className="sp-lab-canvas"
          viewBox={`${viewBox.left} ${viewBox.top} ${viewBox.width} ${viewBox.height}`}
          role="group"
          aria-label={de ? 'Buchstaben trennen und verbinden' : 'Harfleri ayırma ve birleştirme alanı'}
          onPointerMove={moveDrag}
          onPointerUp={(event) => finishDrag(event)}
          onPointerCancel={(event) => finishDrag(event, true)}
          onLostPointerCapture={(event) => finishDrag(event, true)}
        >
          <rect
            className={`sp-lab-join-zone${preview?.joining ? ' is-target' : ''}${preview?.joining && preview.ready ? ' is-ready' : ''}`}
            {...joinZone} rx="14"
          />
          <line className="sp-lab-baseline" x1="144" x2="476" y1={wordBaseline} y2={wordBaseline} />
          {states[0].map((letter, index) => (
            <rect
              key={index}
              className={`sp-lab-slot${preview?.dragging && !preview.joining && preview.active === index ? (preview.ready ? ' is-target is-ready' : ' is-target') : ''}`}
              x={placedOutlines[word.id][0][index].x - slotWidth / 2} y={slotTop} width={slotWidth} height={slotHeight} rx="14"
            />
          ))}
          {current.map((letter, index) => {
            const hitShape = preview || local ? letter : outlines[word.id][mask][index];
            const [left, top, right, bottom] = bounds([...hitShape.body, ...hitShape.marks]);
            const width = Math.max(32, right - left + 6);
            const hitTop = Math.min(-34, top - 4);
            const inSlot = !contains(mask, index) && !preview;
            const verb = contains(mask, index) ? (de ? 'trennen' : 'ayır') : (de ? 'verbinden' : 'birleştir');
            return (
              <g
                key={index}
                className={`sp-lab-letter ${tones[index]}`}
                transform={`translate(${letter.x} ${letter.y})`}
                role="button"
                tabIndex={0}
                aria-label={`${word.parts[index].c} · ${verb}`}
                onPointerDown={(event) => startDrag(event, index)}
                onKeyDown={(event) => keyboardToggle(event, index)}
              >
                <rect
                  className="sp-lab-hit"
                  x={inSlot ? placedOutlines[word.id][0][index].x - letter.x - slotWidth / 2 : (left + right - width) / 2}
                  y={inSlot ? slotTop - letter.y : hitTop}
                  width={inSlot ? slotWidth : width}
                  height={inSlot ? slotHeight : Math.max(46, bottom - hitTop + 6)}
                  rx="7"
                />
                <path d={paths(letter.body)} />
                <path d={paths(letter.marks)} opacity={letter.markOpacity ?? 1} />
              </g>
            );
          })}
        </svg>
      </div>
      <p role="status" className="sp-builder-status">{message}</p>
    </div>
  );
}
