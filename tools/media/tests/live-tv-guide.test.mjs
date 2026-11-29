import assert from 'node:assert/strict';
import test from 'node:test';
import { beijingDate, programSlots } from '../scripts/live-tv-guide.mjs';

const at = value => Date.parse(value);

test('the programme date changes at midnight in Beijing', () => {
  assert.equal(beijingDate(at('2026-11-29T15:59:59Z')), '2026-11-29');
  assert.equal(beijingDate(at('2026-11-29T16:00:00Z')), '2026-11-30');
});

test('programme slots switch at the scheduled start and respect gaps', () => {
  const first = { title: '晚间新闻', start: at('2026-11-29T15:30:00Z'), end: at('2026-11-29T15:59:00Z') };
  const second = { title: '午夜新闻', start: at('2026-11-29T16:00:00Z'), end: at('2026-11-29T16:30:00Z') };
  const programmes = [first, second];
  assert.deepEqual(programSlots(programmes, first.start), { current: first, next: second });
  assert.deepEqual(programSlots(programmes, first.end), { current: undefined, next: second });
  assert.deepEqual(programSlots(programmes, second.start), { current: second, next: undefined });
  assert.deepEqual(programSlots(programmes, second.end), { current: undefined, next: undefined });
});

test('before a first known start the next programme is listed on its own', () => {
  const programme = { title: '早间节目', start: 180_000, end: 240_000 };
  assert.deepEqual(programSlots([programme], programme.start - 1), { current: undefined, next: programme });
  assert.deepEqual(programSlots([], programme.start), { current: undefined, next: undefined });
});
