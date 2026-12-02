// Progress storage: round trip, reset, and no throw when storage is missing, full or corrupt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgress, KEY_PREFIX } from '../web/progress.mjs';
import { seeded } from './helpers.mjs';

const memory = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); }, removeItem() { throw new Error('blocked'); } };

test('keys are namespaced per app and unit', () => {
  const p = createProgress(memory());
  assert.equal(p.key('academy', '02-x'), `${KEY_PREFIX}academy:02-x`);
});
test('save, load, isDone and reset', () => {
  const s = memory(), p = createProgress(s);
  assert.equal(p.load('a', 'u'), null);
  assert.equal(p.save('a', 'u', { done: true, n: 1 }), true);
  assert.deepEqual(p.load('a', 'u'), { done: true, n: 1 });
  assert.equal(p.isDone('a', 'u'), true);
  assert.equal(p.isDone('a', 'other'), false);
  p.reset('a', 'u');
  assert.equal(p.load('a', 'u'), null);
  assert.equal(s.m.size, 0);
});
test('corrupt or non-object values load as null', () => {
  const s = memory(), p = createProgress(s);
  for (const raw of ['{oops', '[1]', '"x"', '5', 'null']) { s.m.set(p.key('a', 'u'), raw); assert.equal(p.load('a', 'u'), null, raw); }
});
test('property: any JSON state round trips, and a failing storage never throws', () => {
  seeded(21, 200, (r) => {
    const state = { done: r() > 0.5, files: { [`f${Math.floor(r() * 9)}.md`]: `t${r()}` }, list: [r(), r()] };
    const p = createProgress(memory());
    p.save('a', 'u', state);
    assert.deepEqual(p.load('a', 'u'), state);
    const b = createProgress(broken);
    assert.equal(b.save('a', 'u', state), false);
    assert.equal(b.load('a', 'u'), null);
    assert.equal(b.reset('a', 'u'), false);
    assert.equal(b.isDone('a', 'u'), false);
  });
});
