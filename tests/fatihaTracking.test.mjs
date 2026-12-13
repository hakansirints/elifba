import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_SURAHS } from '../src/site/data/siteSurahsData.js';
import { FATIHA_RANGES, FATIHA_TIMING, fatihaCueAt } from '../src/site/data/fatihaTracking.js';

test('Fatiha tracking covers each word and points at a base letter in order', () => {
  const { ayahs, media } = SITE_SURAHS.fatiha;
  assert.equal(media.video, 'assets/videos/fatiha2.mp4');
  assert.equal(FATIHA_TIMING.length, ayahs.length);
  let previousTime = -1;
  ayahs.forEach(({ ar }, ayah) => {
    const words = ar.split(' ');
    const timing = FATIHA_TIMING[ayah];
    assert.equal(timing.length, words.length);
    assert.equal(timing[0][0][0], FATIHA_RANGES[ayah][0]);
    timing.forEach((letters, word) => {
      const length = words[word].replace(/\p{M}/gu, '').length;
      assert.ok(letters.length);
      let previousLetter = -1;
      for (const [time, letter] of letters) {
        assert.ok(time > previousTime);
        assert.ok(letter > previousLetter && letter < length);
        assert.deepEqual(fatihaCueAt(time), { time, ayah, word, letter });
        previousTime = time;
        previousLetter = letter;
      }
    });
  });
});

test('Fatiha tracking clears during pauses and holds the long final vowel', () => {
  assert.equal(fatihaCueAt(0), null);
  for (const [start, end] of FATIHA_RANGES) {
    assert.equal(fatihaCueAt(start - 0.01), null);
    assert.ok(fatihaCueAt(end - 0.01));
    assert.equal(fatihaCueAt(end), null);
  }
  assert.equal(fatihaCueAt(58.5), fatihaCueAt(61.3));
  assert.equal(fatihaCueAt(66), null);
});
