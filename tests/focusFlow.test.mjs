import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonFlow, readingStride } from '../src/site/utils/focusFlow.js';
import { SITE_ACTIVE_LESSONS } from '../src/site/data/siteCurriculum.js';

test('Elifba has 38 distinct routes in curriculum order', () => {
  const routes = SITE_ACTIVE_LESSONS.filter(item => item.sectionId === 1).map(item => item.route);
  assert.equal(routes.length, 38);
  const fethaStart = routes.indexOf('/ders/ustun');
  assert.deepEqual(routes.slice(fethaStart, fethaStart + 9), [
    '/ders/ustun', '/ders/ustun/alfabe', '/ders/ustun/ornekler',
    '/ders/esre', '/ders/esre/alfabe', '/ders/esre/ornekler',
    '/ders/otre', '/ders/otre/alfabe', '/ders/otre/ornekler',
  ]);
  const medStart = routes.indexOf('/ders/med/elif');
  assert.deepEqual(routes.slice(medStart, medStart + 7), [
    '/ders/med/elif', '/ders/med/elif/okuma',
    '/ders/med/ye', '/ders/med/ye/okuma',
    '/ders/med/vav', '/ders/med/vav/okuma', '/ders/med/ornekler',
  ]);
  assert.equal(new Set(routes).size, routes.length);
  assert.equal(routes[0], '/ders/kuran-harfleri');
  assert.equal(routes.at(-1), '/ders/el-takisi/ornekler');
});

test('rule panels and rows form one reversible sequence', () => {
  for (const options of [{ steps: 5 }, { rows: 10 }, { steps: 2, rows: 7 }, { steps: 1 }]) {
    const flow = lessonFlow(options);
    assert.equal(flow.total, (options.steps || 0) + (options.rows || 0));
    for (let i = flow.total - 1; i >= 0; i--) {
      const { step, activeRow } = flow.position(i);
      assert.equal(flow.progress(step, activeRow).index, i);
    }
  }
});

test('practice starts on its first row and all mode needs only one screen', () => {
  const options = { steps: 2, practiceOnly: true, rows: 7 };
  const flow = lessonFlow(options);
  assert.deepEqual(flow.position(0), { step: 2, activeRow: 0 });
  assert.deepEqual(flow.position(6), { step: 2, activeRow: 6 });
  const table = lessonFlow({ ...options, viewMode: 'all' });
  assert.equal(table.total, 1);
  assert.equal(table.progress(2, 6).index, 0);
});

test('Only short reading rows share a desktop page', () => {
  const rows = [[{ word: 'وَلَمْ يَكُنْ' }], [{ word: 'تَ' }]];
  assert.equal(readingStride(rows, true, 40), 2);
  assert.equal(readingStride(rows, false, 40), 1);
  assert.equal(readingStride(rows, true, 44), 1);
  for (const item of [{ word: 'وَلَمْ يَكُنْ لَهُ' }, { word: 'ب', span2: true }, { word: 'ابتثجحخدذ' }]) {
    assert.equal(readingStride([[item], ...rows], true, 40), 1);
    assert.equal(readingStride([...rows, [item]], true, 40), 2);
  }
});
