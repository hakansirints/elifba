import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activitiesForPage,
  createPairs,
  restoreActivityProgress,
  finishActivity,
  MEMORY_LEVELS,
} from '../src/data/bookActivities.js';
import {
  createTrainQuestions,
  createChameleonQuestions,
  LETTER_POSITIONS,
} from '../src/data/letterPositions.js';
import { memoryReducer, newMemoryGame, performMonteSwap } from '../src/utils/memoryGame.js';
import { SHAPE_GROUPS } from '../src/data/alphabetData.js';
import { readStore, emptyStore } from '../src/utils/learningStore.js';
import { evaluateDrawing } from '../src/utils/drawingEvaluation.js';

test('Only pages 14 and 17 offer the active book activities', () => {
  for (let page = 6; page <= 74; page++) {
    const expected = page === 14 ? 4 : page === 17 ? 2 : 0;
    assert.equal(activitiesForPage(page).length, expected);
  }
  assert.ok(activitiesForPage(14).some(a => a.id === 'squirrel'));
  for (let page = 6; page <= 74; page++) {
    if (page !== 14) {
      assert.equal(
        activitiesForPage(page).some(a => a.id === 'squirrel'),
        false,
        `Page ${page} should not have squirrel game`
      );
    }
  }
  assert.ok(activitiesForPage(14).some(a => a.id === 'makhraj'));
  assert.ok(activitiesForPage(14).some(a => a.id === 'pairs'));
  assert.ok(activitiesForPage(14).some(a => a.id === 'trace'));
  assert.equal(activitiesForPage(17)[0].id, 'train');
  assert.equal(activitiesForPage(17)[1].id, 'chameleon');
});

test('Page 17 letter positions and games generate valid questions with four options and correct answers', () => {
  assert.equal(LETTER_POSITIONS.length, 28);
  const trainQs = createTrainQuestions(() => 0.5, 6);
  assert.equal(trainQs.length, 6);
  for (const q of trainQs) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.correctForm));
  }

  const chamQs = createChameleonQuestions(() => 0.5, 6);
  assert.equal(chamQs.length, 6);
  for (const q of chamQs) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.correctForm));
  }
});

test('Memory decks offer 6, 8 or 10 unique letter pairs and default to twelve cards', () => {
  assert.equal(createPairs(14).length, 12);
  for (const page of [14, 15, 16]) {
    for (const count of MEMORY_LEVELS) {
      for (const random of [() => 0.1, () => 0.7]) {
        const cards = createPairs(page, random, count);
        assert.equal(cards.length, count * 2);
        assert.equal(new Set(cards.map(c => c.key)).size, count * 2);
        const ids = [...new Set(cards.map(c => c.letter.id))];
        assert.equal(ids.length, count);
        for (const id of ids) assert.equal(cards.filter(c => c.letter.id === id).length, 2);
        if (page === 15) {
          assert.ok(SHAPE_GROUPS.some(g => g.ids.filter(id => ids.includes(id)).length >= 2));
        }
      }
    }
  }
});

test('Memory locks a mismatched pair until conceal and prevents double flips and replayed matches', () => {
  const cards = createPairs(14, () => 0.4);
  const first = cards[0];
  const other = cards.find(c => c.letter.id !== first.letter.id);
  const mate = cards.find(c => c.key !== first.key && c.letter.id === first.letter.id);
  let s = newMemoryGame(cards);
  s = memoryReducer(s, { type: 'flip', key: first.key });
  assert.equal(memoryReducer(s, { type: 'flip', key: first.key }), s);
  assert.equal(memoryReducer(s, { type: 'flip', key: 'invalid' }), s);
  s = memoryReducer(s, { type: 'flip', key: other.key });
  assert.equal(s.feedback, 'mismatch');
  assert.equal(s.turns, 1);
  assert.equal(memoryReducer(s, { type: 'flip', key: mate.key }), s);
  s = memoryReducer(s, { type: 'conceal' });
  assert.deepEqual(s.open, []);
  s = memoryReducer(s, { type: 'flip', key: first.key });
  s = memoryReducer(s, { type: 'flip', key: mate.key });
  assert.equal(s.feedback, 'match');
  assert.equal(s.matched.length, 2);
  assert.equal(s.cards.length, cards.length);
  assert.equal(memoryReducer(s, { type: 'flip', key: first.key }), s);
  for (const id of new Set(cards.map(c => c.letter.id))) {
    for (const c of cards.filter(c => c.letter.id === id)) {
      s = memoryReducer(s, { type: 'flip', key: c.key });
    }
  }
  assert.equal(s.feedback, 'complete');
  assert.equal(s.matched.length, cards.length);
  const restarted = memoryReducer(s, { type: 'restart', cards: createPairs(16, () => 0.7, 10) });
  assert.equal(restarted.cards.length, 20);
  assert.equal(restarted.turns, 0);
  assert.deepEqual(restarted.matched, []);
});

test('Monte swap actively shuffles card positions across slots and preserves deck consistency', () => {
  const deck = createPairs(14);
  const swapped = performMonteSwap(deck);
  assert.equal(swapped.length, deck.length);
  assert.deepEqual(new Set(swapped.map(c => c.key)), new Set(deck.map(c => c.key)));
  const movedCount = deck.filter((c, i) => swapped[i].key !== c.key).length;
  assert.ok(movedCount >= 4, `Expected cards to swap slots, got movedCount=${movedCount}`);
  let s = newMemoryGame(deck);
  s = memoryReducer(s, { type: 'shuffle', cards: swapped });
  assert.deepEqual(s.cards, swapped);
  assert.deepEqual(s.open, []);
});

test('First entry stays undecided for old stores; both explicit preferences survive reload', () => {
  assert.equal(
    readStore({
      getItem: () => JSON.stringify({ version: 2, reader: { notes: { 14: 'Kalsın' }, bookmarks: [14] } }),
    }).reader.preferences.activitiesEnabled,
    null
  );
  for (const enabled of [true, false]) {
    const store = emptyStore();
    store.reader.preferences.activitiesEnabled = enabled;
    const restored = readStore({ getItem: () => JSON.stringify(store) });
    assert.equal(restored.reader.preferences.activitiesEnabled, enabled);
    assert.equal(
      readStore({
        getItem: () => JSON.stringify({ ...store, reader: { preferences: { activitiesEnabled: 'true' } } }),
      }).reader.preferences.activitiesEnabled,
      null
    );
  }
});

test('Completed activity IDs are unique; attempts are bounded, valid and survive store migration', () => {
  let p = { completed: [], attempts: [] };
  for (let n = 0; n < 35; n++) p = finishActivity(p, 14, 'pairs', { correct: 3, total: 3 });
  assert.deepEqual(p.completed, ['14:pairs']);
  assert.equal(p.attempts.length, 30);
  const invalid = restoreActivityProgress({
    completed: ['14:pairs', '14:pairs', '74:grid', null],
    attempts: [{}, { id: '14:pairs', correct: 4, total: 3, at: 1 }],
  });
  assert.deepEqual(invalid, { completed: ['14:pairs'], attempts: [] });
  const store = emptyStore();
  store.reader.activityProgress = p;
  store.reader.notes = { 14: 'Not' };
  store.reader.bookmarks = [16];
  const restored = readStore({ getItem: () => JSON.stringify(store) });
  assert.deepEqual(restored.reader.activityProgress, p);
  assert.equal(restored.reader.notes[14], 'Not');
  assert.deepEqual(restored.reader.bookmarks, [16]);
});

test('Drawing evaluation guards against empty or tiny drawings and handles fallback safely', () => {
  assert.equal(evaluateDrawing('ا', []).correct, false);
  assert.equal(evaluateDrawing('ا', [[[0.5, 0.5]]]).correct, false);
  const dummyStroke = Array.from({ length: 16 }, (_, i) => [0.5, 0.1 + i * 0.05]);
  const res = evaluateDrawing('ا', [dummyStroke]);
  assert.ok(typeof res.correct === 'boolean');
});
