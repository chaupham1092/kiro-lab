import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { resolveKiroHome } from '../src/kirohome.mjs';
import { seeded } from './helpers.mjs';

test('Property 7: KIRO_HOME acceptance rule, examples (validates 6.8, 7.1)', () => {
  const home = path.join(os.tmpdir(), 'fake-home-user');
  const ok = path.join(os.tmpdir(), 'somewhere-else');
  assert.equal(resolveKiroHome({}, home).dir, path.join(home, '.kiro'));
  assert.equal(resolveKiroHome({ KIRO_HOME: ok }, home).dir, path.resolve(ok));
  assert.equal(resolveKiroHome({ KIRO_HOME: 'relative/dir' }, home).source, 'ignored-relative');
  assert.equal(resolveKiroHome({ KIRO_HOME: path.parse(os.tmpdir()).root }, home).source, 'ignored-root');
  assert.equal(resolveKiroHome({ KIRO_HOME: home }, home).source, 'ignored-contains-home');
  assert.equal(resolveKiroHome({ KIRO_HOME: path.dirname(home) }, home).source, 'ignored-contains-home');
  assert.equal(resolveKiroHome({ KIRO_HOME: path.join(home, 'sub') }, home).source, 'KIRO_HOME');
});

test('Property 7: KIRO_HOME is used only when absolute, not a root, and neither the home nor its ancestor (600 seeded cases)', () => {
  const home = path.join(os.tmpdir(), 'fake-home-user', 'me');
  const pieces = ['', '/', '\\', '.', '..', 'x', 'fake-home-user', 'me', path.parse(home).root, home, path.dirname(home), path.join(home, 'sub'), os.tmpdir(), 'rel/dir'];
  seeded(17, 600, (r) => {
    const v = Array.from({ length: 1 + Math.floor(r() * 3) }, () => pieces[Math.floor(r() * pieces.length)]).join(r() < 0.5 ? '' : path.sep);
    const res = resolveKiroHome({ KIRO_HOME: v }, home);
    if (res.source === 'KIRO_HOME') {
      const norm = path.resolve(v);
      const rel = path.relative(norm, home);
      assert.ok(path.isAbsolute(v), `not absolute: ${v}`);
      assert.notEqual(path.parse(norm).root, norm, `root accepted: ${v}`);
      assert.ok(rel !== '' && (rel.startsWith('..') || path.isAbsolute(rel)), `home or ancestor accepted: ${v}`);
    } else assert.equal(res.dir, path.join(home, '.kiro'));
  });
});
