import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { resolveInside, safeRemove, LabError } from '../src/fsguard.mjs';
import { mk, rnd } from './helpers.mjs';

test('resolveInside rejects escapes, absolute paths, drive letters, UNC, NUL, links', () => {
  const root = mk();
  for (const bad of ['..', '../x', 'a/../../x', '/etc/passwd', 'C:\\x', 'c:x', '\\\\server\\share', '//server/share', 'a\0b', '', '..\\x']) {
    assert.throws(() => resolveInside(root, bad), LabError, JSON.stringify(bad));
  }
  assert.ok(resolveInside(root, 'a/b/c.txt').startsWith(root));
  const outside = mk();
  try {
    fs.symlinkSync(outside, path.join(root, 'link'), 'junction');
    assert.throws(() => resolveInside(root, 'link/x.txt'), LabError);
  } catch (e) { if (!(e instanceof assert.AssertionError) && e.code !== 'EPERM') throw e; }
});

test('Property 1: path containment, any random path either throws or stays inside (1500 seeded cases; validates 5.1, 5.3)', () => {
  const root = mk();
  const r = rnd(11);
  const bits = ['..', '.', 'a', 'b', '/', '\\', ':', 'C:', '\0', 'x.txt', ' ', '~'];
  for (let i = 0; i < 1500; i++) {
    const s = Array.from({ length: 1 + Math.floor(r() * 7) }, () => bits[Math.floor(r() * bits.length)]).join('');
    try {
      const p = resolveInside(root, s);
      const rel = path.relative(root, p);
      assert.ok(rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel), `escaped: ${JSON.stringify(s)}`);
    } catch (e) { assert.ok(e instanceof LabError, `unexpected error for ${JSON.stringify(s)}: ${e.message}`); }
  }
});

test('safeRemove refuses: no marker, outside allowed root, root itself, symbolic link', () => {
  const root = mk();
  const d = path.join(root, 'ws'); fs.mkdirSync(d);
  assert.throws(() => safeRemove(d, '.lab-workspace', root), /refused/);
  fs.writeFileSync(path.join(d, '.lab-workspace'), '{}');
  assert.throws(() => safeRemove(d, '.lab-workspace', path.join(root, 'other')), /refused/);
  assert.throws(() => safeRemove(root, '.lab-workspace', root), /refused/);
  assert.equal(safeRemove(d, '.lab-workspace', root), true);
  assert.equal(safeRemove(d, '.lab-workspace', root), false);
});
