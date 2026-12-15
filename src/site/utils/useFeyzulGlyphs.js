import { useEffect, useState } from 'react';

const fontFamily = '"Diyanet Elifba"';
const fontSize = 66;
const resolution = 4;
const samples = 80;
const joiner = '\u200D';
let glyphsPromise;

function resample(loop, size, offsetX, offsetY) {
  const lengths = [0];
  for (let i = 1; i < loop.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]));
  }
  const length = lengths.at(-1);
  const result = [];
  let segment = 1;
  for (let i = 0; i < samples; i++) {
    const distance = length * i / samples;
    while (lengths[segment] < distance) segment++;
    const fraction = (distance - lengths[segment - 1]) / (lengths[segment] - lengths[segment - 1]);
    const [x, y] = loop[segment - 1];
    const [nextX, nextY] = loop[segment];
    result.push(
      Math.round((x + (nextX - x) * fraction - offsetX) / size * 100) / 100,
      Math.round((y + (nextY - y) * fraction - offsetY) / size * 100) / 100,
    );
  }
  return result;
}

// Trace the boundary of the displayed pixels. The font and its outlines are never exported.
function trace(image, offsetX, offsetY) {
  const { data, width, height } = image;
  const stride = width + 1;
  const edges = new Map();
  const filled = (x, y) => x >= 0 && x < width && y >= 0 && y < height
    && data[(y * width + x) * 4 + 3] >= 128;
  function add(from, to) {
    if (!edges.has(from)) edges.set(from, []);
    edges.get(from).push(to);
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!filled(x, y)) continue;
      const top = y * stride + x;
      const bottom = top + stride;
      if (!filled(x, y - 1)) add(top, top + 1);
      if (!filled(x + 1, y)) add(top + 1, bottom + 1);
      if (!filled(x, y + 1)) add(bottom + 1, bottom);
      if (!filled(x - 1, y)) add(bottom, top);
    }
  }

  const contours = [];
  while (edges.size) {
    const start = edges.keys().next().value;
    const point = (index) => [index % stride, Math.floor(index / stride)];
    const loop = [point(start)];
    let node = start;
    do {
      const choices = edges.get(node);
      if (!choices?.length) break;
      const next = choices.pop();
      if (!choices.length) edges.delete(node);
      node = next;
      loop.push(point(node));
    } while (node !== start);
    if (node === start && loop.length >= 5) contours.push(resample(loop, resolution, offsetX, offsetY));
  }
  return contours;
}

async function loadFeyzulGlyphs() {
  if (!document.fonts) return null;
  try {
    const loaded = await document.fonts.load(`400 ${fontSize}px ${fontFamily}`, 'ب');
    if (!loaded.length) return null;
  } catch {
    return null;
  }

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  const cache = new Map();

  function setup() {
    context.font = `400 ${fontSize * resolution}px ${fontFamily}`;
    context.direction = 'rtl';
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
  }

  return (letter, form = 0) => {
    const text = `${form & 1 ? joiner : ''}${letter}${form & 2 ? joiner : ''}`;
    if (cache.has(text)) return cache.get(text);
    setup();
    const metrics = context.measureText(text);
    const x = Math.ceil(Math.max(0, metrics.actualBoundingBoxLeft)) + 3;
    const y = Math.ceil(metrics.actualBoundingBoxAscent) + 3;
    canvas.width = x + Math.ceil(Math.max(0, metrics.actualBoundingBoxRight)) + 3;
    canvas.height = Math.max(1, y + Math.ceil(metrics.actualBoundingBoxDescent) + 3);
    setup();
    context.fillText(text, x, y);
    const result = {
      advance: metrics.width / resolution,
      body: trace(context.getImageData(0, 0, canvas.width, canvas.height), x, y),
      marks: [],
    };
    cache.set(text, result);
    return result;
  };
}

export default function useFeyzulGlyphs() {
  const [glyphs, setGlyphs] = useState(null);
  useEffect(() => {
    let active = true;
    glyphsPromise ??= loadFeyzulGlyphs();
    glyphsPromise.then((value) => {
      if (active) setGlyphs(() => value);
    });
    return () => { active = false; };
  }, []);
  return glyphs;
}
