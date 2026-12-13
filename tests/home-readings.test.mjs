import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HOME_READINGS, GERMAN_READINGS, nextReading, readingOnEntry, rememberReading,
} from '../src/site/data/homeReadings.js';

for (const [lang, list] of [['tr', HOME_READINGS], ['de', GERMAN_READINGS]]) {
  test(`Only Diyanet publications alternate without repeats (${lang})`, () => {
    const seen = new Set();
    let current = nextReading(null, lang);
    for (let i = 0; i < list.length; i++) {
      assert.ok(!seen.has(current.url));
      seen.add(current.url);
      assert.ok(current.text.trim());
      assert.ok(current.source.trim());
      const source = new URL(current.url);
      assert.equal(source.protocol, 'https:');
      assert.ok(source.hostname.endsWith('.diyanet.gov.tr'));
      if (lang === 'de') assert.equal(source.hostname, 'dinhizmetleri.diyanet.gov.tr');
      else if (current.type === 'verse') assert.equal(source.hostname, 'kuran.diyanet.gov.tr');
      const next = nextReading(current.url, lang);
      assert.notEqual(current.type, next.type);
      current = next;
    }
    assert.equal(current, list[0]);
  });
}

test('Repeated renders do not advance a reading, even without browser storage', () => {
  const first = readingOnEntry();
  assert.equal(first, readingOnEntry());
  rememberReading(first);
  rememberReading(first);
  assert.equal(readingOnEntry(), nextReading(first.url));
  assert.equal(nextReading('invalid'), HOME_READINGS[0]);
});

test('Language editions and old saved sources cannot supply a different publisher', () => {
  const unknown = 'https://example.org/old-reading';
  assert.equal(nextReading(unknown), HOME_READINGS[0]);
  assert.equal(nextReading(HOME_READINGS[1].url, 'de'), GERMAN_READINGS[0]);
  assert.equal(nextReading(GERMAN_READINGS[1].url), HOME_READINGS[0]);
  assert.equal(HOME_READINGS.length, 16);
  assert.equal(GERMAN_READINGS.length, 16);
});
