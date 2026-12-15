export function pointInSvg(svg, { x, y }) {
  const rect = svg.getBoundingClientRect();
  const view = svg.viewBox.baseVal;
  // Both boards use SVG's centered, aspect-preserving fit.
  const scale = Math.min(rect.width / view.width, rect.height / view.height);
  if (!scale) return null;
  return {
    x: view.x + (x - rect.left - (rect.width - view.width * scale) / 2) / scale,
    y: view.y + (y - rect.top - (rect.height - view.height * scale) / 2) / scale,
  };
}

export function insideRect({ x, y }, left, top, right, bottom) {
  return x >= left && x <= right && y >= top && y <= bottom;
}

export function pointerMoved(from, to) {
  return Math.hypot(to.x - from.x, to.y - from.y) >= 6;
}
