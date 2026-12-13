import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HOME_READINGS, nextReading, readingOnEntry, rememberReading,
} from '../src/site/data/homeReadings.js';

test('Home readings alternate without repeating until all sources have appeared', () => {
  const seen = new Set();
  let current = nextReading(null);
  for (let i = 0; i < HOME_READINGS.length; i++) {
    assert.ok(!seen.has(current.url));
    seen.add(current.url);
    for (const lang of ['tr', 'de']) {
      assert.ok(current[lang].trim());
      assert.ok(current.source[lang].trim());
    }
    const source = new URL(current.url);
    assert.equal(source.protocol, 'https:');
    assert.equal(source.hostname, current.type === 'verse' ? 'kuran.diyanet.gov.tr' : 'sunnah.com');
    const next = nextReading(current.url);
    assert.notEqual(current.type, next.type);
    current = next;
  }
  assert.equal(current, HOME_READINGS[0]);
});

test('Repeated renders do not advance a reading, even without browser storage', () => {
  const first = readingOnEntry();
  assert.equal(first, readingOnEntry());
  rememberReading(first);
  rememberReading(first);
  assert.equal(readingOnEntry(), nextReading(first.url));
  assert.equal(nextReading('invalid'), HOME_READINGS[0]);
});
