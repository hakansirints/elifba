import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { pointerMoved } from '../../utils/pointerDrag.js';
import '../styles/activity-tile-drag.css';

const clientPoint = event => ({ x: event.clientX, y: event.clientY });

export function dropTargetAt({ x, y }, elements) {
  const hit = document.elementFromPoint(x, y);
  const direct = elements.findIndex(element => element?.contains(hit));
  if (direct !== -1) return direct;

  // Give gaps a small touch tolerance without accepting a clipped wagon or slot.
  let distance = 10;
  let target = -1;
  elements.forEach((element, index) => {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const nearX = Math.max(rect.left + 1, Math.min(rect.right - 1, x));
    const nearY = Math.max(rect.top + 1, Math.min(rect.bottom - 1, y));
    const delta = Math.hypot(x - nearX, y - nearY);
    if (delta < distance && element.contains(document.elementFromPoint(nearX, nearY))) {
      target = index;
      distance = delta;
    }
  });
  return target;
}

function scrollContainer(source) {
  for (let node = source.parentElement; node; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight && /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)) return node;
  }
  return document.scrollingElement;
}

export function useActivityTileDrag({ enabled, targetAt, onDrop, onTap }) {
  const gesture = useRef(null);
  const frame = useRef(null);
  const [preview, setPreview] = useState(null);

  function stopFrame() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }

  function cancel() {
    const drag = gesture.current;
    gesture.current = null;
    stopFrame();
    setPreview(null);
    if (drag?.source.hasPointerCapture(drag.id)) drag.source.releasePointerCapture(drag.id);
  }

  useEffect(() => stopFrame, []);
  useEffect(() => { if (!enabled) cancel(); }, [enabled]);

  function update(drag) {
    const { x, y } = drag.point;
    setPreview({ item: drag.item, over: targetAt(drag.point), style: {
      ...drag.style, left: x - drag.offsetX, top: y - drag.offsetY,
    } });
  }

  function scroll() {
    frame.current = null;
    const drag = gesture.current;
    if (!drag?.moved) return;
    const { scroller, point } = drag;
    const root = scroller === document.scrollingElement;
    const rect = root ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
    const edge = 40;
    const direction = point.y < rect.top + edge ? -1 : point.y > rect.bottom - edge ? 1 : 0;
    const previous = scroller.scrollTop;
    if (direction) scroller.scrollTop += direction * 10;
    if (scroller.scrollTop !== previous) update(drag);
    frame.current = requestAnimationFrame(scroll);
  }

  function begin(event, item) {
    if (!enabled || event.button !== 0 || !event.isPrimary || gesture.current) return;
    const source = event.currentTarget;
    const rect = source.getBoundingClientRect();
    const origin = clientPoint(event);
    const { font } = getComputedStyle(source.querySelector('.activity-glyph') || source);
    gesture.current = {
      id: event.pointerId, source, item, origin, point: origin, moved: false,
      offsetX: origin.x - rect.left, offsetY: origin.y - rect.top,
      style: { width: rect.width, height: rect.height, font }, scroller: scrollContainer(source),
    };
    source.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    drag.point = clientPoint(event);
    if (!drag.moved && !pointerMoved(drag.origin, drag.point)) return;
    drag.moved = true;
    update(drag);
    if (frame.current === null) frame.current = requestAnimationFrame(scroll);
  }

  function finish(event, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const point = clientPoint(event);
    cancel();
    if (cancelled || !enabled) return;
    if (!drag.moved && !pointerMoved(drag.origin, point)) onTap(drag.item);
    else {
      const target = targetAt(point);
      if (target !== -1) onDrop(drag.item, target);
    }
  }

  return {
    begin, cancel, preview,
    handlers: {
      onPointerMove: move,
      onPointerUp: finish,
      onPointerCancel: event => finish(event, true),
      onLostPointerCapture: event => finish(event, true),
    },
  };
}

export function ActivityTilePreview({ preview, children }) {
  if (!preview) return null;
  return createPortal(
    <div className="activity-tile-preview" aria-hidden="true" style={preview.style}>{children}</div>,
    document.body,
  );
}
