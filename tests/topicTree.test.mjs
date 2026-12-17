import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_SECTIONS, SITE_ACTIVE_LESSONS } from '../src/site/data/siteCurriculum.js';
import { nextChild, searchSections, topicMenu } from '../src/site/utils/topicTree.js';

const search = query => searchSections(SITE_SECTIONS, query);
const routes = query => search(query).flatMap(s => s.topics.flatMap(t => t.lessons.map(l => l.route)));

test('searching a vowel returns its lessons before unrelated sibling lessons', () => {
  const match = search('ESRE')[0].topics[0];
  assert.equal(match.lessons[0].route, '/ders/esre');
  assert.equal(match.lessons.length, 3);
  assert.equal(match.topic.subtopics.length, 9);
  assert.equal(routes('harekeler').length, 9);
  assert.equal(routes('fatiha')[0], '/ders/fatiha');
  assert.equal(routes('kisa namaz sureleri').length, 12);
  assert.deepEqual(routes('  '), []);
  assert.deepEqual(routes('xyzxyz'), []);
});

test('each active lesson is reachable through both language names', () => {
  for (const lesson of SITE_ACTIVE_LESSONS) {
    for (const label of [lesson.nameTr, lesson.nameDe]) {
      assert.ok(routes(label).includes(lesson.route), label);
    }
  }
});

test('continue prefers latest unfinished visit, then the first gap, never a finished lesson', () => {
  const topic = SITE_SECTIONS[0].topics[1];
  const lessons = {};
  const next = () => nextChild(topic, { lessons });
  assert.equal(next(), topic.subtopics[0]);
  lessons[topic.subtopics[1].route] = { status: 'prog', updatedAt: 2 };
  lessons[topic.subtopics[3].route] = { status: 'prog', updatedAt: 3 };
  assert.equal(next(), topic.subtopics[3]);
  for (const l of topic.subtopics.slice(1)) lessons[l.route] = { status: 'done' };
  assert.equal(next(), topic.subtopics[0]);
  lessons[topic.subtopics[0].route] = { status: 'done' };
  assert.equal(next(), undefined);
});

test('menu keeps hidden steps in order, resumes the next step, and counts complete groups', () => {
  const topic = SITE_SECTIONS[0].topics.find(item => item.page === 18);
  const progress = { lessons: { '/ders/ustun': { status: 'done' } } };
  const menu = () => topicMenu(topic, progress);

  assert.deepEqual(menu().entries.map(item => item.nameTr), ['Üstün', 'Esre', 'Ötre']);
  assert.deepEqual(menu().entries.flatMap(item => item.subtopics), topic.subtopics);
  assert.equal(menu().entries[0].resumeRoute, '/ders/ustun/alfabe');
  assert.equal(menu().done, 0);
  progress.lessons['/ders/ustun/alfabe'] = { status: 'done' };
  progress.lessons['/ders/ustun/ornekler'] = { status: 'prog', updatedAt: 1 };
  assert.equal(menu().suggested.resumeRoute, '/ders/ustun/ornekler');
  progress.lessons['/ders/ustun/ornekler'] = { status: 'done' };
  assert.equal(menu().done, 1);
  assert.equal(menu().suggested.resumeRoute, '/ders/esre');

  const sedde = SITE_SECTIONS[0].topics.find(item => item.page === 30);
  const single = topicMenu(sedde, { lessons: { '/ders/sedde': { status: 'done' } } });
  assert.equal(single.entries.length, 1);
  assert.equal(single.entries[0].resumeRoute, '/ders/sedde/ornekler');
  assert.equal(single.done, 0);
});
