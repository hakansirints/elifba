// Contours use equally spaced samples from Amiri Regular. See public/vendor/amiri/OFL.txt.
const mix = (from, to, progress) => from + (to - from) * progress;
export const clamp = (value) => Math.max(0, Math.min(1, value));
export const ease = (progress) => progress * progress * (3 - 2 * progress);
export const joinedGlyphScale = 0.9;

export function scaleContours(contours, scale) {
  return contours.map((points) => points.map((coordinate) => Math.round(coordinate * scale * 100) / 100));
}

function measure(points) {
  let area = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < points.length; i += 2) {
    const next = (i + 2) % points.length;
    area += points[i] * points[next + 1] - points[next] * points[i + 1];
    x += points[i];
    y += points[i + 1];
  }
  const count = points.length / 2;
  return { area: area / 2, x: x / count, y: y / count };
}

// Shift the starting point while keeping the contour's winding direction.
function align(from, to) {
  let bestOffset = 0;
  let bestCost = Infinity;
  for (let offset = 0; offset < to.length; offset += 2) {
    let cost = 0;
    for (let i = 0; i < from.length; i += 2) {
      const j = (i + offset) % to.length;
      cost += (from[i] - to[j]) ** 2 + (from[i + 1] - to[j + 1]) ** 2;
    }
    if (cost < bestCost) {
      bestOffset = offset;
      bestCost = cost;
    }
  }
  return [...to.slice(bestOffset), ...to.slice(0, bestOffset)];
}

function collapse(contour) {
  const { x, y } = measure(contour);
  return contour.map((_, index) => index % 2 ? y : x);
}

function pairContours(from, to) {
  const available = to.map((contour) => ({ contour, ...measure(contour) }));
  const matched = from.map((contour) => {
    const shape = measure(contour);
    let closest = -1;
    let bestCost = Infinity;
    available.forEach((candidate, index) => {
      if (Math.sign(shape.area) !== Math.sign(candidate.area)) return;
      const distance = (shape.x - candidate.x) ** 2 + (shape.y - candidate.y) ** 2;
      const areaRatio = (Math.abs(shape.area) + 1) / (Math.abs(candidate.area) + 1);
      const cost = distance + 135 * Math.log(areaRatio) ** 2;
      if (cost < bestCost) {
        closest = index;
        bestCost = cost;
      }
    });
    if (closest < 0) return [contour, collapse(contour)];
    const [target] = available.splice(closest, 1);
    return [contour, align(contour, target.contour)];
  });
  return matched.concat(available.map(({ contour }) => [collapse(contour), contour]));
}

export function paths(contours) {
  return contours.map((points) => {
    let path = 'M' + points[0] + ' ' + points[1];
    for (let i = 2; i < points.length; i += 2) {
      path += 'L' + points[i] + ' ' + points[i + 1];
    }
    return path + 'Z';
  }).join('');
}

function interpolateContours(pairs, progress) {
  return pairs.map(([from, to]) => from.map(
    (coordinate, i) => Math.round(mix(coordinate, to[i], progress) * 100) / 100,
  ));
}

export function bounds(contours) {
  if (!contours.length) return [-7, -18, 7, 5];
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const points of contours) {
    for (let i = 0; i < points.length; i += 2) {
      left = Math.min(left, points[i]);
      top = Math.min(top, points[i + 1]);
      right = Math.max(right, points[i]);
      bottom = Math.max(bottom, points[i + 1]);
    }
  }
  return [left, top, right, bottom];
}

export function transition(from, to) {
  return from.map((letter, index) => ({
    from: letter,
    to: to[index],
    body: pairContours(letter.body, to[index].body),
    marks: pairContours(letter.marks, to[index].marks),
  }));
}

export function blend(plan, progress, held = -1, point) {
  return plan.map(({ from, to, body, marks }, index) => ({
    x: index === held ? point.x : mix(from.x, to.x, progress),
    y: index === held ? point.y : mix(from.y, to.y, progress),
    body: progress === 0 ? from.body : progress === 1 ? to.body : interpolateContours(body, progress),
    marks: progress === 0 ? from.marks : progress === 1 ? to.marks : interpolateContours(marks, progress),
    markOpacity: mix(from.marks.length ? 1 : 0, to.marks.length ? 1 : 0, progress),
  }));
}
