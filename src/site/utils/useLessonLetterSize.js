import { useState } from 'react';

const SIZE_MIN = 26;
const SIZE_MAX = 54;
const SIZE_STEP = 4;
const SIZE_DEFAULT = 40;
const SIZE_KEY = 'elifba_site_letters_size_v1';

function loadSize() {
  try {
    const size = Number(window.localStorage.getItem(SIZE_KEY));
    if (size >= SIZE_MIN && size <= SIZE_MAX) return size;
  } catch {
    // Keep the default when storage is unavailable.
  }
  return SIZE_DEFAULT;
}

export default function useLessonLetterSize(de) {
  const [size, setSize] = useState(loadSize);

  function update(next) {
    setSize(next);
    try {
      window.localStorage.setItem(SIZE_KEY, String(next));
    } catch {
      // Still apply the size for this session.
    }
  }

  return {
    size,
    controls: {
      label: de ? 'Schriftgröße' : 'Yazı Boyutu',
      onDecrease: () => update(Math.max(SIZE_MIN, size - SIZE_STEP)),
      onReset: () => update(SIZE_DEFAULT),
      onIncrease: () => update(Math.min(SIZE_MAX, size + SIZE_STEP)),
      canDecrease: size > SIZE_MIN,
      canReset: size !== SIZE_DEFAULT,
      canIncrease: size < SIZE_MAX,
    },
  };
}
