export function lessonFlow({ steps = 0, rows = 0, practiceOnly = false, viewMode = 'row' }) {
  const first = practiceOnly ? steps : 0;
  const practice = viewMode === 'all' && rows ? 1 : rows;
  const total = steps - first + practice;

  function position(index) {
    const offset = first + Math.max(0, Math.min(index, total - 1));
    return { step: Math.min(offset, steps), activeRow: Math.max(0, offset - steps) };
  }

  function progress(step, activeRow) {
    const inRows = step === steps && practice > 0 && viewMode === 'row';
    const index = step - first + (inRows ? activeRow : 0);
    return {
      index, total,
      unit: inRows ? 'row' : 'step',
      current: inRows ? activeRow + 1 : index + 1,
      count: inRows ? rows : steps - first + Number(Boolean(practice)),
    };
  }

  return { position, progress, total };
}

export function readingStride(rows, desktop, size) {
  if (!desktop || size > 40 || rows.length < 2) return 1;
  // The final unpaired row always occupies its own page.
  const paired = rows.slice(0, rows.length - rows.length % 2);
  const fits = paired.every(row => row.length <= 6 && row.every(({ word, span2 }) =>
    !span2 && word && word.replace(/\p{M}/gu, '').length <= 7
  ));
  return fits ? 2 : 1;
}
