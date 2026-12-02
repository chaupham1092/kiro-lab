// Virtual file tree: path rules, read-only fake home, snapshot and diff, JSON round trip. Seeded loops for the properties.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vfs, normalizePath, HOME_ROOT, VfsError } from '../web/vfs.mjs';
import { seeded } from './helpers.mjs';

test('normalizePath cleans separators and rejects escapes', () => {
  assert.equal(normalizePath('./a\\b//c.md'), 'a/b/c.md');
  for (const bad of ['', '..', 'a/../../b', '/etc/x', 'C:/x', '~/x', 'a/b?.md']) assert.throws(() => normalizePath(bad), VfsError, bad);
  assert.equal(normalizePath(`${HOME_ROOT}/steering/x.md`), `${HOME_ROOT}/steering/x.md`);
  assert.throws(() => normalizePath(`${HOME_ROOT}/../x`), VfsError);
});

test('write, read, rename, remove and tree', () => {
  const v = new Vfs({ files: { 'a.md': 'A' } });
  v.write('.kiro/steering/x.md', 'X');
  assert.equal(v.read('.kiro/steering/x.md'), 'X');
  v.rename('a.md', 'b.md');
  assert.deepEqual(v.list(), ['.kiro/steering/x.md', 'b.md']);
  assert.throws(() => v.rename('b.md', '.kiro/steering/x.md'), /already exists/);
  const t = v.tree();
  assert.equal(t.children[0].name, '.kiro');
  assert.equal(t.children[0].children[0].children[0].path, '.kiro/steering/x.md');
  assert.equal(v.remove('b.md'), true);
  assert.throws(() => v.read('b.md'), VfsError);
});

test('the fake Kiro home is read-only and hidden from the project listing', () => {
  const v = new Vfs({ files: { 'a.md': 'A' }, home: { 'steering/g.md': 'G' } });
  assert.deepEqual(v.list(), ['a.md']);
  assert.deepEqual(v.list(HOME_ROOT), [`${HOME_ROOT}/steering/g.md`]);
  assert.throws(() => v.write(`${HOME_ROOT}/steering/g.md`, 'x'), /read-only/);
  assert.throws(() => v.remove(`${HOME_ROOT}/steering/g.md`), /read-only/);
  assert.equal(new Vfs({ home: { 'a': '1' }, homeWritable: true }).write(`${HOME_ROOT}/b`, '2'), `${HOME_ROOT}/b`);
});

test('property: written text reads back and no accepted path escapes the root', () => {
  const alphabet = ['a', 'b', '.', '..', '/', '\\', ' ', '~', ':', 'x.md'];
  seeded(11, 300, (r) => {
    const raw = Array.from({ length: 1 + Math.floor(r() * 6) }, () => alphabet[Math.floor(r() * alphabet.length)]).join('');
    let p;
    try { p = normalizePath(raw); } catch (e) { assert.ok(e instanceof VfsError); return; }
    assert.ok(!p.startsWith('/') && !p.split('/').includes('..'), p);
    assert.equal(normalizePath(p), p, 'normalising twice changes nothing');
    const v = new Vfs();
    if (p.startsWith(HOME_ROOT)) { assert.throws(() => v.write(p, 't')); return; }
    const text = `t${r()}`;
    v.write(raw, text);
    assert.equal(v.read(p), text);
  });
});

test('property: snapshot then no change gives an empty diff; any change is reported', () => {
  seeded(12, 100, (r) => {
    const home = {};
    for (let i = 0; i < 1 + Math.floor(r() * 4); i++) home[`f${i}.md`] = String(r());
    const v = new Vfs({ home, homeWritable: true });
    const snap = v.snapshot();
    assert.deepEqual(v.diff(snap), { added: [], removed: [], changed: [] });
    v.write(`${HOME_ROOT}/new.md`, 'n');
    assert.deepEqual(v.diff(snap).added, [`${HOME_ROOT}/new.md`]);
    v.write(`${HOME_ROOT}/f0.md`, 'changed');
    assert.deepEqual(v.diff(snap).changed, [`${HOME_ROOT}/f0.md`]);
  });
});

test('JSON round trip keeps files, home and the writable flag', () => {
  const v = new Vfs({ files: { 'a/b.md': 'x' }, home: { 'steering/g.md': 'G' } });
  const w = Vfs.fromJSON(JSON.parse(JSON.stringify(v.toJSON())));
  assert.deepEqual(w.toJSON(), v.toJSON());
  assert.deepEqual(w.snapshot(), v.snapshot());
});
