import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSiteProgress,
  getTopicProgressSummary,
  getLessonStatus,
  getActivityEntry,
} from '../src/site/utils/siteProgress.js';
import {
  findLessonTrail,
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
  assert.equal(match.topic.subtopics.length, 6);

  const summary = getTopicProgressSummary(match.topic, {
    lessons: {
      '/ders/ustun': { status: 'done', visits: 1 },
      '/ders/ustun/ornekler': { status: 'done', visits: 1 },
      '/ders/esre': { status: 'prog', visits: 1 },
    },
    activities: {},
  });

  assert.equal(summary.total, 6);
  assert.equal(summary.done, 2);
  assert.equal(summary.prog, 1);
  assert.equal(summary.pct, 33);
  assert.equal(summary.status, 'prog');
});

test('findLessonTrail returns parent hub, sibling list, and next topic route', () => {
  const trail = findLessonTrail('/ders/otre/ornekler');
  assert.ok(trail);
  assert.equal(trail.scope, 'topic');
  assert.equal(trail.hubRoute, '/konu/harekeler');
  assert.equal(trail.siblings.length, 6);
  assert.equal(trail.siblingIndex, 5);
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

  const afterFethaWords = getNextStepForLesson('/ders/ustun/ornekler');
  assert.equal(afterFethaWords.route, '/ders/esre');
  assert.equal(afterFethaWords.isNextTopic, false);

  const afterOtreWords = getNextStepForLesson('/ders/otre/ornekler');
  assert.equal(afterOtreWords.route, '/konu/med');
  assert.equal(afterOtreWords.isNextTopic, true);

  assert.equal(getLessonActivities('/ders/kuran-harfleri/kurallar')[0].key, 'quiz-letters');
  assert.equal(getLessonActivities('/ders/kuran-harfleri/karisik')[0].key, 'act-14-squirrel');
  const alfabeHub = findTopicByHubSlug('kuran-harfleri');
  assert.equal(getTopicActivities(alfabeHub.topic).length, 7);
});
