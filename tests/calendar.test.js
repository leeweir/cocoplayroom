import test from 'node:test';
import assert from 'node:assert/strict';
import { gardenTheme, isNewRelease, untilMidnight } from '../library.js';

test('new labels last exactly seven calendar days in Beijing, including across New Year', () => {
  const start = Date.parse('2026-12-28T16:00:00Z');
  const end = Date.parse('2027-01-04T16:00:00Z');
  const date = '2026-12-29';
  assert.equal(untilMidnight(end - 1), 1);
  assert.equal(untilMidnight(end), 24 * 60 * 60 * 1000);
  assert.equal(isNewRelease(undefined, start), false);
  assert.equal(isNewRelease('unknown', start), false);
  assert.equal(isNewRelease(date, start - 1), false);
  assert.equal(isNewRelease(date, start), true);
  assert.equal(isNewRelease(date, end - 1), true);
  assert.equal(isNewRelease(date, end), false);
});

test('the garden changes with the season and Christmas in Beijing', () => {
  for (const [date, theme] of [
    ['2026-04-01', 'spring'], ['2026-06-01', 'summer'],
    ['2026-09-01', 'autumn'], ['2026-12-01', 'winter'],
    ['2026-12-20', 'christmas'], ['2026-12-25', 'christmas'], ['2026-12-26', 'winter'],
  ]) {
    assert.equal(gardenTheme(Date.parse(date + 'T00:00:00+08:00')), theme, date);
  }
  assert.equal(gardenTheme(Date.parse('2026-12-19T15:59:59Z')), 'winter');
});

test('lanterns take precedence from Chinese New Year through the Lantern Festival', () => {
  assert.equal(gardenTheme(Date.parse('2026-02-16T15:59:59Z')), 'winter');
  assert.equal(gardenTheme(Date.parse('2026-02-16T16:00:00Z')), 'lunar');
  assert.equal(gardenTheme(Date.parse('2026-03-03T15:59:59Z')), 'lunar');
  assert.equal(gardenTheme(Date.parse('2026-03-03T16:00:00Z')), 'spring');
});
