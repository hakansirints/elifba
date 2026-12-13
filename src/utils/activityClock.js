// Game time excludes help and orientation pauses, including pending round transitions.
export function createActivityClock() {
  const timers = new Set();
  let pausedAt = null;
  let excluded = 0;
  const now = () => (pausedAt ?? performance.now()) - excluded;

  function arm(timer) {
    timer.id = setTimeout(() => {
      timers.delete(timer);
      timer.callback();
    }, Math.max(0, timer.due - now()));
  }
  function after(callback, delay) {
    const timer = { callback, due: now() + delay };
    timers.add(timer);
    if (pausedAt === null) arm(timer);
    return timer;
  }
  function cancel(timer) {
    if (timers.delete(timer)) clearTimeout(timer.id);
  }
  function pause() {
    if (pausedAt !== null) return;
    pausedAt = performance.now();
    timers.forEach(timer => clearTimeout(timer.id));
  }
  function resume() {
    if (pausedAt === null) return;
    excluded += performance.now() - pausedAt;
    pausedAt = null;
    timers.forEach(arm);
  }
  return { now, after, cancel, pause, resume, clear: () => timers.forEach(cancel) };
}
