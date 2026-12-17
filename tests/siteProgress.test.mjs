import test from 'node:test';
import assert from 'node:assert/strict';
import {
  markLessonVisited, markLessonCompleted, markActivityCompleted, markActivityPlayed, markCardStudied, loadSiteProgress,
  normalizeSiteProgress, getTrailProgress, bestResult, activityProgressKey,
  getTopicProgressSummary,
  getLessonStatus,
  getActivityEntry,
} from '../src/site/utils/siteProgress.js';
import {
  findLessonTrail, lessonActivityDefaults,
  findNextResumeLesson,
  findTopicByHubSlug,
  getLessonActivities,
  getNextStepForLesson,
  getTopicActivities,
} from '../src/site/data/siteCurriculum.js';

test('normalizeSiteProgress sanitizes malformed entries and preserves valid lesson and activity records', () => {
  const normalized = normalizeSiteProgress({
    lessons: {
      '/ders/ustun': { status: 'done', visits: 3, updatedAt: 1000 },
      '/ders/esre': { status: 'prog', visits: 0 },
      'invalid-key': { status: 'done', visits: 1 },
      '/ders/bad': { status: 'unknown' },
    },
    activities: {
      'quiz-letters': { status: 'done', plays: 2, best: '9/10' },
      '': { status: 'done', plays: 1 },
    },
  });

  assert.equal(getLessonStatus('/ders/ustun', normalized), 'done');
  assert.equal(getLessonStatus('/ders/esre', normalized), 'prog');
  assert.equal(getLessonStatus('/ders/otre', normalized), 'idle');
  assert.equal(normalized.lessons['invalid-key'], undefined);
  assert.equal(normalized.lessons['/ders/bad'], undefined);

  const quiz = getActivityEntry('quiz-letters', normalized);
  assert.equal(quiz.status, 'done');
  assert.equal(quiz.plays, 2);
  assert.equal(quiz.best, '9/10');
});

test('findTopicByHubSlug resolves Harekeler hub and getTopicProgressSummary calculates percentages', () => {
  const match = findTopicByHubSlug('harekeler');
  assert.ok(match);
  assert.equal(match.topic.subtopics.length, 9);

  const summary = getTopicProgressSummary(match.topic, {
    lessons: {
      '/ders/ustun': { status: 'done', visits: 1 },
      '/ders/ustun/ornekler': { status: 'done', visits: 1 },
      '/ders/esre': { status: 'prog', visits: 1 },
    },
    activities: {},
  });

  assert.equal(summary.total, 9);
  assert.equal(summary.done, 2);
  assert.equal(summary.prog, 1);
  assert.equal(summary.pct, 22);
  assert.equal(summary.status, 'prog');
});

test('findLessonTrail returns parent hub, sibling list, and next topic route', () => {
  const trail = findLessonTrail('/ders/otre/ornekler');
  assert.ok(trail);
  assert.equal(trail.scope, 'topic');
  assert.equal(trail.hubRoute, '/konu/harekeler');
  assert.equal(trail.siblings.length, 9);
  assert.equal(trail.siblingIndex, 8);
  assert.equal(trail.isLastInTopic, true);
  assert.equal(trail.nextTopicRoute, '/konu/med');

  const prayerTrail = findLessonTrail('/ders/subhaneke');
  assert.ok(prayerTrail);
  assert.equal(prayerTrail.scope, 'section');
  assert.equal(prayerTrail.parentRoute, '/?bolum=2');
  assert.equal(prayerTrail.siblings.length, 12);

  const farzTrail = findLessonTrail('/ders/namaz-farzlari');
  assert.ok(farzTrail);
  assert.equal(farzTrail.scope, 'section');
  assert.equal(farzTrail.parentRoute, '/?bolum=4');
  assert.equal(farzTrail.siblings.length, 3);
  assert.equal(farzTrail.isLastInTopic, true);
});

test('findNextResumeLesson picks first unfinished lesson when progress exists', () => {
  const fresh = findNextResumeLesson(1, { lessons: {}, activities: {} });
  assert.equal(fresh.mode, 'start');
  assert.equal(fresh.lesson.route, '/ders/kuran-harfleri');

  const resumed = findNextResumeLesson(1, {
    lessons: {
      '/ders/kuran-harfleri': { status: 'done', visits: 1 },
      '/ders/kuran-harfleri/kurallar': { status: 'done', visits: 1 },
    },
    activities: {},
  });
  assert.equal(resumed.mode, 'resume');
  assert.equal(resumed.lesson.route, '/ders/kuran-harfleri/karisik');
});

test('getNextStepForLesson advances seamlessly without premature home exit and maps lesson activities', () => {
  const afterMixed = getNextStepForLesson('/ders/kuran-harfleri/karisik');
  assert.equal(afterMixed.route, '/ders/harf-bicimleri');
  assert.equal(afterMixed.isNextTopic, false);

  assert.equal(getNextStepForLesson('/ders/ustun').route, '/ders/ustun/alfabe');
  assert.equal(getNextStepForLesson('/ders/ustun/alfabe').route, '/ders/ustun/ornekler');
  assert.equal(getNextStepForLesson('/ders/esre').route, '/ders/esre/alfabe');
  assert.equal(getNextStepForLesson('/ders/esre/alfabe').route, '/ders/esre/ornekler');
  assert.equal(getNextStepForLesson('/ders/otre').route, '/ders/otre/alfabe');
  assert.equal(getNextStepForLesson('/ders/otre/alfabe').route, '/ders/otre/ornekler');
  const afterFethaWords = getNextStepForLesson('/ders/ustun/ornekler');
  assert.equal(afterFethaWords.route, '/ders/esre');
  assert.equal(afterFethaWords.isNextTopic, false);

  const afterOtreWords = getNextStepForLesson('/ders/otre/ornekler');
  assert.equal(afterOtreWords.route, '/konu/med');
  assert.equal(afterOtreWords.isNextTopic, true);

  assert.equal(getLessonActivities('/ders/kuran-harfleri/kurallar')[0].key, 'quiz-letters');
  assert.deepEqual(getLessonActivities('/ders/kuran-harfleri/karisik').map(a => a.key), ['act-14-trace', 'act-14-squirrel']);
  assert.deepEqual(getLessonActivities('/ders/harf-bicimleri').map(a => a.key), ['act-17-train']);
  const alfabeHub = findTopicByHubSlug('kuran-harfleri');
  assert.equal(getTopicActivities(alfabeHub.topic).length, 6);
});

test('last lesson alone never completes a trail and filling an earlier gap does', () => {
  const trail = findLessonTrail('/ders/harf-bicimleri');
  const lessons = { '/ders/harf-bicimleri': { status: 'done' } };
  const partial = getTrailProgress(trail, { lessons });
  assert.equal(partial.complete, false);
  assert.equal(partial.done, 1);
  assert.equal(partial.firstMissing.route, '/ders/kuran-harfleri');
  for (const sub of trail.siblings) lessons[sub.route] = {status: 'done'};
  assert.equal(getTrailProgress(findLessonTrail('/ders/kuran-harfleri'), { lessons }).complete, true);
});

test('each prayer needs its own record for each game, independent of legacy status', () => {
  for (const key of ['kunut-train', 'kunut-ladder', 'kunut-eraser']) {
    const activities = { [key]: {status:'done', plays:5} };
    assert.equal(getActivityEntry(key, { activities }, 'kunut2').status, 'idle');
    activities[activityProgressKey(key, 'kunut1')] = {status:'done', plays:1};
    assert.equal(getActivityEntry(key, { activities }).status, 'prog');
    assert.equal(getActivityEntry(key, { activities }, 'kunut2').status, 'idle');
    activities[activityProgressKey(key, 'kunut2')] = {status:'done', plays:1};
    assert.equal(getActivityEntry(key, { activities }).status, 'done');
  }
  assert.equal(lessonActivityDefaults('/ders/kunut-2').dua, 'kunut2');
  assert.equal(lessonActivityDefaults('/ders/kuran-harfleri/karisik').stage, 2);
  assert.equal(activityProgressKey('quiz-letters', 'kunut1'), 'quiz-letters');
  assert.equal(bestResult('9/10', '5/10'), '9/10');
  assert.equal(bestResult('4/6', '4/5'), '4/5');
});

test('visits do not award lessons and replays preserve studied cards and best scores', t => {
  const values = new Map();
  const previous = globalThis.window;
  t.after(() => {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  });
  globalThis.window = {
    localStorage: { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) },
    dispatchEvent() {},
  };
  const path = '/ders/harf-bicimleri';
  markLessonVisited(path);
  markLessonVisited('/ders/kuran-harfleri/karisik');
  assert.equal(getLessonStatus(path, loadSiteProgress()), 'prog');
  markLessonCompleted(path);
  markLessonVisited(path);
  assert.equal(getLessonStatus(path, loadSiteProgress()), 'done');

  const key = 'act-14-makhraj';
  markActivityPlayed(key);
  markCardStudied(key, 1);
  markCardStudied(key, 1);
  markCardStudied(key, 29);
  markActivityPlayed(key);
  const study = getActivityEntry(key, loadSiteProgress());
  assert.deepEqual(study.cards, [1, 29]);
  assert.equal(study.status, 'prog');
  markActivityCompleted('quiz-letters', '9/10');
  markActivityPlayed('quiz-letters');
  markActivityCompleted('quiz-letters', '4/10');
  assert.equal(getActivityEntry('quiz-letters', loadSiteProgress()).best, '9/10');
});
