import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { takeSnapshot, diffSnapshots, hashTree } from '../src/snapshot.mjs';
import { scratch, seeded } from './helpers.mjs';

// ---------- snapshot, diff, restore (fake Kiro home) ----------
test('snapshot/diff/restore: reports added/changed/removed, restore undoes one added path, state paths ignored', () => {
  const s = scratch();
  const before = takeSnapshot(s.kh);
  assert.ok(before['settings/permissions.yaml']);
  assert.equal(before['sessions/s1.json'], undefined, 'state class is not snapshotted');
  fs.mkdirSync(path.join(s.kh, 'workspace-roots', 'abc'), { recursive: true });
  fs.writeFileSync(path.join(s.kh, 'workspace-roots', 'abc', 'permissions.yaml'), 'workspaceTrusted: true\n');
  fs.writeFileSync(path.join(s.kh, 'settings', 'permissions.yaml'), 'rules: [x]\n');
  fs.rmSync(path.join(s.kh, 'steering', 'unrelated.md'));
  fs.writeFileSync(path.join(s.kh, 'sessions', 's2.json'), '{}');
  const d = diffSnapshots(before, takeSnapshot(s.kh));
  assert.deepEqual(d, { added: ['workspace-roots/abc/permissions.yaml'], removed: ['steering/unrelated.md'], changed: ['settings/permissions.yaml'] });
  assert.deepEqual(diffSnapshots(before, before), { added: [], removed: [], changed: [] });
  const rev = diffSnapshots(takeSnapshot(s.kh), before);
  assert.deepEqual([rev.added, rev.removed], [d.removed, d.added]);
});

// Property 4 in this slice: diff algebra and one-path restore of an added file. Restoring changed or removed files needs a backup snapshot, which the slice does not take.
test('Property 4: diff(a,a) is empty, diff(a,b) and diff(b,a) swap added and removed, deleting an added path returns the tree to before (200 seeded cases; validates 6.3, 6.5, 6.7)', () => {
  const s = scratch();
  const names = ['settings/a.yaml', 'steering/b.md', 'hooks/c.json', 'workspace-roots/h/p.yaml', 'sessions/s.json', 'memories/m.md'];
  const put = (rel, text) => { fs.mkdirSync(path.dirname(path.join(s.kh, rel)), { recursive: true }); fs.writeFileSync(path.join(s.kh, rel), text); };
  seeded(23, 200, (r) => {
    for (const rel of names) fs.rmSync(path.join(s.kh, rel), { force: true });
    for (const rel of names) if (r() < 0.5) put(rel, 'v' + Math.floor(r() * 3));
    const a = takeSnapshot(s.kh);
    for (const rel of names) { const x = r(); if (x < 0.25) fs.rmSync(path.join(s.kh, rel), { force: true }); else if (x < 0.5) put(rel, 'w' + Math.floor(r() * 3)); }
    const b = takeSnapshot(s.kh);
    assert.deepEqual(diffSnapshots(a, a), { added: [], removed: [], changed: [] });
    const ab = diffSnapshots(a, b);
    const ba = diffSnapshots(b, a);
    assert.deepEqual([ab.added, ab.removed, ab.changed], [ba.removed, ba.added, ba.changed]);
    const before = hashTree(s.kh);
    const extra = 'steering/new-' + Math.floor(r() * 1000) + '.md';
    const base = takeSnapshot(s.kh);
    put(extra, 'x');
    assert.deepEqual(diffSnapshots(base, takeSnapshot(s.kh)).added, [extra]);
    fs.rmSync(path.join(s.kh, extra));
    assert.equal(hashTree(s.kh), before);
  });
});
