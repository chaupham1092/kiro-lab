import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { newPack } from '../src/scaffold.mjs';
import { openPack } from '../src/pack.mjs';
import { lintAll } from '../src/cli.mjs';
import { testPack } from '../src/testpack.mjs';
import { LabError } from '../src/fsguard.mjs';
import { mk, seeded, KB_SRC, SKELETON_SRC } from './helpers.mjs';

const BIN = path.join(SKELETON_SRC, 'bin', 'lab.mjs');

function gates(dir) {
  const p = openPack({ pack: dir }, dir);
  const lint = lintAll(p);
  const tp = testPack(p);
  return { lint, tp };
}

test('lab-engine 3.2: a scaffolded pack passes lint and test-pack unchanged, then is deleted', () => {
  const dir = path.join(mk('kiro-lab-scaffold-'), 'my-new-pack');
  const r = newPack(dir, { kb: KB_SRC });
  assert.equal(r.name, 'my-new-pack');
  const pack = JSON.parse(fs.readFileSync(path.join(dir, 'pack.json'), 'utf8'));
  assert.equal(pack.name, 'my-new-pack'); assert.equal(pack.title, 'My New Pack');
  const { lint, tp } = gates(dir);
  assert.deepEqual(lint.map((x) => [x.id, x.errors]), [['01-hello-pack', []]]);
  assert.deepEqual(tp, [{ id: '01-hello-pack', fails: [] }]);
  fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  assert.equal(fs.existsSync(dir), false);
});

test('lab-engine 3.1/3.2: CLI new-pack, then lint and test-pack through --pack, exit 0', () => {
  const root = mk('kiro-lab-scaffold-');
  const run = (args) => spawnSync(process.execPath, [BIN, ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, KIRO_HOME: path.join(root, 'fake-home') } });
  const a = run(['new-pack', 'third', '--kb', KB_SRC]);
  assert.equal(a.status, 0, a.stderr);
  assert.equal(run(['lint', '--pack', 'third']).status, 0);
  assert.equal(run(['test-pack', '--pack', 'third']).status, 0);
  assert.equal(fs.existsSync(path.join(root, 'third', '.lab', 'workspace')), false);
});

test('lab-engine 3.2: existing non-empty target gives exit 2 and nothing is written; an empty folder is accepted', () => {
  const root = mk('kiro-lab-scaffold-');
  const full = path.join(root, 'full');
  fs.mkdirSync(full); fs.writeFileSync(path.join(full, 'keep.txt'), 'x');
  assert.throws(() => newPack(full, { kb: KB_SRC }), (e) => e instanceof LabError && e.code === 2);
  assert.deepEqual(fs.readdirSync(full), ['keep.txt']);
  const r = spawnSync(process.execPath, [BIN, 'new-pack', 'full'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 2); assert.match(r.stderr, /not empty/);
  const empty = path.join(root, 'empty'); fs.mkdirSync(empty);
  newPack(empty, { kb: KB_SRC });
  assert.ok(fs.existsSync(path.join(empty, 'pack.json')));
  const none = spawnSync(process.execPath, [BIN, 'new-pack'], { cwd: root, encoding: 'utf8' });
  assert.equal(none.status, 2);
});

test('Property 2 (lab-engine): scaffolded packs pass lint and test-pack for any usable name (8 seeded names; validates 3.1, 3.3)', () => {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABC0123456789 _-';
  seeded(21, 8, (r) => {
    let name = 'p';
    for (let i = 0, n = 1 + Math.floor(r() * 12); i < n; i++) name += alphabet[Math.floor(r() * alphabet.length)];
    const dir = path.join(mk('kiro-lab-scaffold-'), name.trim() || 'p');
    newPack(dir, { kb: KB_SRC });
    const { lint, tp } = gates(dir);
    assert.deepEqual(lint.flatMap((x) => x.errors), []);
    assert.deepEqual(tp.flatMap((x) => x.fails), []);
  });
});