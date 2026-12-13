import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_ACTIVITIES } from '../src/site/data/siteCurriculum.js';
import { activityGuides } from '../src/site/data/activityGuides.js';
import { createActivityClock } from '../src/utils/activityClock.js';

test('Each activity has a guide in both site languages and its own route', () => {
  const routes = new Set(SITE_ACTIVITIES.map(activity => activity.route));
  assert.equal(routes.size, SITE_ACTIVITIES.length);
  for (const { id } of SITE_ACTIVITIES) {
    for (const lang of ['tr', 'de']) assert.ok(activityGuides[id]?.[lang]?.trim(), id + ' ' + lang);
  }
});

test('Help holds the current time, pending transitions and new timers until resume', async () => {
  const clock = createActivityClock();
  const events = [];
  clock.after(() => events.push('before'), 0);
  clock.pause();
  const time = clock.now();
  clock.pause();
  clock.after(() => events.push('during'), 0);
  const cancelled = clock.after(() => events.push('cancelled'), 0);
  clock.cancel(cancelled);
  const tick = () => new Promise(resolve => setTimeout(resolve, 10));
  await tick();
  assert.equal(clock.now(), time);
  assert.deepEqual(events, []);
  clock.resume();
  clock.resume();
  await tick();
  assert.deepEqual(events, ['before', 'during']);
  clock.after(() => events.push('after close'), 0);
  clock.clear();
  await tick();
  assert.deepEqual(events, ['before', 'during']);
});
