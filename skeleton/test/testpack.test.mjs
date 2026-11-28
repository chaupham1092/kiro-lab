import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { testPack } from '../src/testpack.mjs';
import { scratch, packObj, seeded, UNIT } from './helpers.mjs';

test('Property 10: undo is complete for every built unit: start, solution overlay, clean leaves no workspace, keeps progress, fake home unchanged (validates 5.5, 5.6)', () => {
  const s = scratch();
  assert.deepEqual(testPack(packObj(s.pack)), [{ id: UNIT, fails: [] }]);
});

test('Property 10: a unit whose solution does not pass is reported by test-pack (seeded breakage of the solution, 8 cases)', () => {
  seeded(41, 8, (r) => {
    const s = scratch();
    const f = path.join(s.pack, 'lessons', UNIT, 'solution', 'evidence', r() < 0.5 ? 'always-reply.txt' : 'manual-reply.txt');
    fs.writeFileSync(f, 'nothing useful');
    const res = testPack(packObj(s.pack));
    assert.equal(res.length, 1);
    assert.ok(res[0].fails.some((x) => /solution does not pass/.test(x)), JSON.stringify(res));
  });
});
