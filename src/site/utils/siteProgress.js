import { useEffect, useState } from 'react';

export const SITE_PROGRESS_KEY = 'elifba_site_progress_v1';
const PROGRESS_EVENT = 'elifba:site-progress';

function emptyProgress() {
  return { lessons: {}, activities: {} };
}

function normalizeEntry(entry, isActivity = false) {
  if (!entry || typeof entry !== 'object') return null;
  const status = entry.status === 'done' ? 'done' : entry.status === 'prog' ? 'prog' : null;
  if (!status) return null;
  const count = Math.max(0, Math.min(9999, Number(isActivity ? entry.plays : entry.visits) || 0));
  const updatedAt = Number.isFinite(entry.updatedAt) ? entry.updatedAt : Date.now();
  if (isActivity) {
    const best = typeof entry.best === 'string' ? entry.best.slice(0, 40) : '';
    return { status, plays: Math.max(1, count), best, updatedAt };
  }
  return { status, visits: Math.max(1, count), updatedAt };
}

export function normalizeSiteProgress(raw) {
  if (!raw || typeof raw !== 'object') return emptyProgress();
  const lessons = {};
  const activities = {};
  if (raw.lessons && typeof raw.lessons === 'object') {
    for (const [k, v] of Object.entries(raw.lessons)) {
      if (typeof k === 'string' && k.startsWith('/')) {
        const clean = normalizeEntry(v, false);
        if (clean) lessons[k] = clean;
      }
    }
  }
  if (raw.activities && typeof raw.activities === 'object') {
    for (const [k, v] of Object.entries(raw.activities)) {
      if (typeof k === 'string' && k.length > 0 && k.length <= 64) {
        const clean = normalizeEntry(v, true);
        if (clean) activities[k] = clean;
      }
    }
  }
  return { lessons, activities };
}

export function loadSiteProgress() {
  try {
    const raw = window.localStorage?.getItem(SITE_PROGRESS_KEY);
    if (!raw) return emptyProgress();
    return normalizeSiteProgress(JSON.parse(raw));
  } catch {
    return emptyProgress();
  }
}

export function saveSiteProgress(next) {
  const normalized = normalizeSiteProgress(next);
  try {
    window.localStorage?.setItem(SITE_PROGRESS_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota/private-mode errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: normalized }));
  }
  return normalized;
}

export function markLessonVisited(route) {
  if (!route || typeof route !== 'string' || !route.startsWith('/ders/')) return loadSiteProgress();
  const prev = loadSiteProgress();
  const cur = prev.lessons[route];
  const nextStatus = cur?.status === 'done' ? 'done' : 'prog';
  return saveSiteProgress({
    ...prev,
    lessons: {
      ...prev.lessons,
      [route]: {
        status: nextStatus,
        visits: (cur?.visits || 0) + 1,
        updatedAt: Date.now(),
      },
    },
  });
}

export function markLessonCompleted(route) {
  if (!route || typeof route !== 'string' || !route.startsWith('/ders/')) return loadSiteProgress();
  const prev = loadSiteProgress();
  const cur = prev.lessons[route];
  return saveSiteProgress({
    ...prev,
    lessons: {
      ...prev.lessons,
      [route]: {
        status: 'done',
        visits: Math.max(1, cur?.visits || 1),
        updatedAt: Date.now(),
      },
    },
  });
}

export function toggleLessonCompleted(route) {
  if (!route || typeof route !== 'string' || !route.startsWith('/ders/')) return loadSiteProgress();
  const prev = loadSiteProgress();
  const cur = prev.lessons[route];
  const nextLessons = { ...prev.lessons };
  if (cur?.status === 'done') {
    delete nextLessons[route];
  } else {
    nextLessons[route] = {
      status: 'done',
      visits: Math.max(1, cur?.visits || 1),
      updatedAt: Date.now(),
    };
  }
  return saveSiteProgress({ ...prev, lessons: nextLessons });
}

export function markActivityPlayed(activityKey) {
  if (!activityKey || typeof activityKey !== 'string') return loadSiteProgress();
  const prev = loadSiteProgress();
  const cur = prev.activities[activityKey];
  return saveSiteProgress({
    ...prev,
    activities: {
      ...prev.activities,
      [activityKey]: {
        status: cur?.status === 'done' ? 'done' : 'prog',
        plays: (cur?.plays || 0) + 1,
        best: cur?.best || '',
        updatedAt: Date.now(),
      },
    },
  });
}

export function markActivityCompleted(activityKey, best = '') {
  if (!activityKey || typeof activityKey !== 'string') return loadSiteProgress();
  const prev = loadSiteProgress();
  const cur = prev.activities[activityKey];
  return saveSiteProgress({
    ...prev,
    activities: {
      ...prev.activities,
      [activityKey]: {
        status: 'done',
        plays: Math.max(1, cur?.plays || 1),
        best: best || cur?.best || '',
        updatedAt: Date.now(),
      },
    },
  });
}

export function resetTopicProgress(routes = []) {
  const prev = loadSiteProgress();
  const nextLessons = { ...prev.lessons };
  for (const r of routes) {
    if (r) delete nextLessons[r];
  }
  return saveSiteProgress({ ...prev, lessons: nextLessons });
}

export function resetLessonProgress() {
  const prev = loadSiteProgress();
  return saveSiteProgress({ ...prev, lessons: {} });
}

export function resetActivityProgress() {
  const prev = loadSiteProgress();
  return saveSiteProgress({ ...prev, activities: {} });
}

export function resetAllSiteProgress() {
  return saveSiteProgress(emptyProgress());
}

export function getLessonStatus(route, progress) {
  if (!route) return 'idle';
  return progress?.lessons?.[route]?.status || 'idle';
}

export function getActivityEntry(key, progress) {
  if (!key) return { status: 'idle', plays: 0, best: '' };
  return progress?.activities?.[key] || { status: 'idle', plays: 0, best: '' };
}

export function getTopicProgressSummary(topic, progress) {
  if (!topic) return { total: 0, done: 0, prog: 0, pct: 0, status: 'idle' };
  const routes = Array.isArray(topic.subtopics) && topic.subtopics.length > 0
    ? topic.subtopics.filter(st => st.active && st.route).map(st => st.route)
    : topic.route ? [topic.route] : [];
  const total = routes.length;
  let done = 0;
  let prog = 0;
  for (const r of routes) {
    const st = getLessonStatus(r, progress);
    if (st === 'done') done += 1;
    else if (st === 'prog') prog += 1;
  }
  const pct = total ? Math.round((done / total) * 100) : 0;
  const status = total > 0 && done === total ? 'done' : (done > 0 || prog > 0) ? 'prog' : 'idle';
  return { total, done, prog, pct, status, routes };
}

export function useSiteProgress() {
  const [progress, setProgress] = useState(() => loadSiteProgress());

  useEffect(() => {
    const onUpdate = (e) => {
      if (e?.detail) setProgress(normalizeSiteProgress(e.detail));
      else setProgress(loadSiteProgress());
    };
    const onStorage = (e) => {
      if (e.key === SITE_PROGRESS_KEY) setProgress(loadSiteProgress());
    };
    window.addEventListener(PROGRESS_EVENT, onUpdate);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, onUpdate);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return progress;
}
