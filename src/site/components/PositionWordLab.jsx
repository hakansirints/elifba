import React, { useEffect, useRef, useState } from 'react';
import { Magnet, Sparkles } from 'lucide-react';
import { LessonHeading } from './LessonLayout.jsx';
import outlines from '../data/positionLabOutlines.json';
import { blend, bounds, clamp, ease, paths, transition } from '../utils/positionLabMorph.js';

const slotOffset = 24;
const slotTop = 156 + slotOffset;
const slotWidth = 94;
const slotHeight = 130;
const viewBox = { left: 102, top: 0, width: 416, height: 292 + slotOffset };
const tones = ['sp-hl-ini', 'sp-hl-med', 'sp-hl-fin'];
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const contains = (mask, index) => Boolean(mask & (1 << index));
const canDrop = (drag) => drag.draggingOut
  ? drag.held.y >= (drag.from.y + drag.to.y) / 2 && Math.abs(drag.held.x - drag.to.x) <= 68
  : distance(drag.to, drag.held) < 60;
const placedOutlines = Object.fromEntries(Object.entries(outlines).map(([id, states]) => [
  id,
  states.map((letters, mask) => letters.map((letter, index) => (
    contains(mask, index) ? letter : { ...letter, y: letter.y + slotOffset }
  ))),
]));

export default function PositionWordLab({ word, mask, onChange, lang, effects, children }) {
  const de = lang === 'de';
  const all = (1 << word.parts.length) - 1;
  const states = placedOutlines[word.id];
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

  function position(event) {
    const svg = svgRef.current;
    const matrix = svg.getScreenCTM();
    if (!matrix) return null;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(matrix.inverse());
  }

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
    const start = position(event);
    if (!start) return;
    const next = mask ^ (1 << index);
    const from = scene[index];
    const to = states[next][index];
    gesture.current = {
      index, pointerId: event.pointerId, start, next,
      from, to, draggingOut: contains(mask, index),
      held: from, scene, plan: transition(scene, states[next]), moved: false,
      limits: bounds([...from.body, ...from.marks, ...to.body, ...to.marks]),
    };
    svgRef.current.setPointerCapture(event.pointerId);
    setPreview({ scene, active: index, target: to, joining: !contains(mask, index) });
  }

  function moveDrag(event) {
    const drag = gesture.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const point = position(event);
    if (!point || (!drag.moved && distance(point, drag.start) < 5)) return;
    drag.moved = true;
    const [left, top, right, bottom] = drag.limits;
    drag.held = {
      x: Math.max(viewBox.left - left + 6, Math.min(viewBox.left + viewBox.width - right - 6, drag.from.x + point.x - drag.start.x)),
      y: Math.max(viewBox.top - top + 6, Math.min(viewBox.height - bottom - 6, drag.from.y + point.y - drag.start.y)),
    };
    const progress = drag.draggingOut
      ? clamp((distance(drag.held, drag.from) - 8) / 98)
      : clamp(1 - (distance(drag.held, drag.to) - 18) / 132);
    const shapeProgress = motionAllowed() ? ease(progress) : Number(progress >= 0.7);
    drag.scene = blend(drag.plan, shapeProgress, drag.index, drag.held);
    setPreview({ scene: drag.scene, active: drag.index, target: drag.to, joining: !drag.draggingOut, ready: canDrop(drag) });
  }

  function finishDrag(event, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const accepted = !cancelled && (!drag.moved || canDrop(drag));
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
            x="128" y="2" width="364" height="162" rx="14"
          />
          <line className="sp-lab-baseline" x1="144" x2="476" y1="102" y2="102" />
          <text className="sp-lab-slot-label" x="310" y="172" textAnchor="middle" opacity={preview ? 0 : 1}>
            {de ? 'Einzelne Buchstaben' : 'Tek başına'}
          </text>
          {states[0].map((letter, index) => (
            <rect
              key={index}
              className={`sp-lab-slot${preview?.target && !preview.joining && preview.active === index ? (preview.ready ? ' is-target is-ready' : ' is-target') : ''}`}
              x={letter.x - slotWidth / 2} y={slotTop} width={slotWidth} height={slotHeight} rx="14"
            />
          ))}
          {preview?.target && preview.joining && (
            <ellipse className={`sp-lab-target ${tones[preview.active]}`} cx={preview.target.x + 12} cy={preview.target.y - 12} rx="27" ry="20" />
          )}
          {current.map((letter, index) => {
            const [left, top, right, bottom] = bounds([...letter.body, ...letter.marks]);
            const width = Math.max(22, right - left + 6);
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
                  x={inSlot ? -slotWidth / 2 : (left + right - width) / 2}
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
