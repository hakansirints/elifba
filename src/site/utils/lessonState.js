import { createContext, useContext, useLayoutEffect, useState } from 'react';

// Keep transient exercise state out of the student's completion record.
// Snapshot it only when leaving for practice, not on each letter tap.
export const LessonDraft = createContext(null);

export function useLessonState(key, initial) {
  const draft = useContext(LessonDraft);
  const [value, setValue] = useState(() => {
    if (draft && Object.hasOwn(draft, key)) return draft[key];
    return typeof initial === 'function' ? initial() : initial;
  });
  useLayoutEffect(() => {
    if (draft) draft[key] = value;
  }, [draft, key, value]);
  return [value, setValue];
}

export function savePracticeOrigin(main, lesson, { activityList, activityKey }) {
  const scroll = [];
  for (const node of main?.querySelectorAll('[class]') || []) {
    if (!node.scrollTop || !node.classList.length) continue;
    const name = node.classList[0];
    const index = [...main.getElementsByClassName(name)].indexOf(node);
    scroll.push({ name, index, top: node.scrollTop });
  }
  // history.state preserves Sets, including the checked cells of a shuffled board.
  history.replaceState({ ...history.state, lesson, activityList, activityKey, scroll, pageY: window.scrollY }, '');
}

export function restoreScroll(main) {
  if (!main || !history.state?.scroll) return;
  for (const { name, index, top } of history.state.scroll) {
    const node = main.getElementsByClassName(name)[index];
    if (node) node.scrollTop = top;
  }
  window.scrollTo(0, history.state.pageY || 0);
}
