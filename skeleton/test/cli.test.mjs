import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { startUnit, checkUnit, cleanWorkspace } from '../src/cli.mjs';
import { copyTree } from '../src/fsguard.mjs';
import { hashTree } from '../src/snapshot.mjs';
import { mk, rnd, seeded, scratch, packObj, lab, UNIT, SKELETON_SRC } from './helpers.mjs';

test('Property 2: clean removes only the workspace, keeps progress and siblings, is idempotent, fake Kiro home unchanged (validates 5.2, 5.4)', () => {
  const s = scratch();
  const p = packObj(s.pack);
  const k0 = hashTree(s.kh);
  startUnit(p, UNIT);
  copyTree(path.join(s.pack, 'lessons', UNIT, 'solution'), path.join(p.labDir, 'workspace'));
  checkUnit(p, s.env);
  fs.writeFileSync(path.join(p.labDir, 'sibling.txt'), 'keep me');
  assert.equal(cleanWorkspace(p), true);
  assert.equal(fs.existsSync(path.join(p.labDir, 'workspace')), false);
  assert.ok(fs.existsSync(path.join(p.labDir, 'progress.json')));
  assert.equal(fs.readFileSync(path.join(p.labDir, 'sibling.txt'), 'utf8'), 'keep me');
  assert.equal(cleanWorkspace(p), false);
  assert.equal(hashTree(s.kh), k0);
});

test('start: refuses a second start, a planned unit and an unknown unit; --reset restarts', () => {
  const s = scratch();
  const p = packObj(s.pack);
  startUnit(p, UNIT);
  assert.throws(() => startUnit(p, UNIT), /already started/);
  assert.throws(() => startUnit(p, '00-first-run-and-footprint'), /not built yet/);
  assert.throws(() => startUnit(p, '99-nope'), /unknown unit/);
  assert.throws(() => startUnit(p, '../x'), /unknown unit/);
  fs.writeFileSync(path.join(p.labDir, 'workspace', 'evidence', 'junk.txt'), 'x');
  startUnit(p, UNIT, { reset: true });
  assert.equal(fs.existsSync(path.join(p.labDir, 'workspace', 'evidence', 'junk.txt')), false);
});

test('workspace contents: lesson, marker, banner first, checklist after Your turn, tutor and guard shipped', () => {
  const s = scratch();
  const p = packObj(s.pack);
  startUnit(p, UNIT);
  const ws = path.join(p.labDir, 'workspace');
  const lesson = fs.readFileSync(path.join(ws, 'LESSON.md'), 'utf8');
  assert.ok(lesson.startsWith('> **Scope: P (project only).**'));
  assert.ok(lesson.includes('workspace-roots'));
  assert.ok(lesson.indexOf('- [ ] A steering file named crypt-always.md') > lesson.indexOf('## Your turn'));
  assert.ok(!lesson.includes('{{checks}}'));
  for (const f of ['.lab-workspace', 'guestbook.md', '.kiro/agents/tutor.md', '.kiro/hooks/lab-guard.json', '.kiro/hooks/lab-guard.mjs', 'evidence/README.txt']) assert.ok(fs.existsSync(path.join(ws, f)), f);
  assert.ok(fs.statSync(path.join(ws, '.kiro/steering')).isDirectory());
  assert.equal(fs.readdirSync(path.join(ws, '.kiro/steering')).length, 0);
});

test('CLI end to end (scratch copy): snap, start, check fails, solve, check passes, trust residue seen by diff and undone by restore, clean, check --clean', () => {
  const s = scratch();
  const run = (args) => lab(s.pack, args, s.env);
  const k0 = hashTree(s.kh);
  assert.equal(run(['doctor']).code, 0);
  assert.equal(run(['snap']).code, 0);
  assert.equal(run(['start', UNIT]).code, 0);
  const first = run(['check']);
  assert.equal(first.code, 1);
  assert.match(first.out, /FAIL s1/);
  assert.match(first.out, /hint:/);
  assert.match(first.out, /2 of 8 verified/);
  copyTree(path.join(s.pack, 'lessons', UNIT, 'solution'), path.join(s.pack, '.lab', 'workspace'));
  const second = run(['check']);
  assert.equal(second.code, 0, second.out + second.err);
  assert.match(second.out, /8 of 8 verified checks passed/);
  assert.match(second.out, /3 of 3 attested checks passed .*evidence you supplied/);
  // simulate Kiro writing a trust record
  fs.mkdirSync(path.join(s.kh, 'workspace-roots', 'h1'), { recursive: true });
  fs.writeFileSync(path.join(s.kh, 'workspace-roots', 'h1', 'permissions.yaml'), 'workspaceTrusted: true\n');
  assert.equal(run(['check']).code, 0, 'advice-level s11 must not block');
  assert.match(run(['check', '--json']).out, /"s11"/);
  assert.match(run(['diff']).out, /added: 1\n {2}workspace-roots\/h1\/permissions.yaml/);
  const dry = run(['restore']);
  assert.match(dry.out, /would delete: workspace-roots\/h1\/permissions.yaml/);
  assert.ok(fs.existsSync(path.join(s.kh, 'workspace-roots', 'h1', 'permissions.yaml')), 'dry run deletes nothing');
  assert.equal(run(['restore', '--apply']).code, 2, '--apply without --only is refused');
  assert.equal(run(['restore', '--apply', '--only', 'settings/permissions.yaml']).code, 4, 'path not in diff is refused');
  assert.equal(run(['restore', '--apply', '--only', '../x']).code, 4);
  assert.equal(run(['restore', '--apply', '--only', 'workspace-roots/h1/permissions.yaml']).code, 0);
  assert.equal(hashTree(s.kh), k0, 'fake Kiro home equals its starting state after restore');
  assert.equal(run(['clean']).code, 0);
  assert.equal(run(['clean']).out.trim(), 'already clean');
  const cc = run(['check', '--clean']);
  assert.equal(cc.code, 0, cc.out + cc.err);
  assert.match(cc.out, /workspace is gone/);
  assert.match(cc.out, /progress mark is kept/);
  assert.match(cc.out, /only you can undo this/);
  assert.match(run(['list']).out, /02-steering-house-rules {2}built {2}passed/);
});

test('CLI: usage and environment errors have exit codes 2 and 3 and say what, why, next', () => {
  const s = scratch();
  const bad = lab(s.pack, ['start', 'nope'], s.env);
  assert.equal(bad.code, 2);
  assert.match(bad.err, /Problem:.*\nWhy:.*\nNext:/);
  assert.equal(lab(s.pack, ['frobnicate'], s.env).code, 2);
  assert.equal(lab(s.pack, ['start', UNIT, '--bogus'], s.env).code, 2);
  assert.equal(lab(s.pack, ['check'], s.env).code, 2, 'no active unit');
  assert.equal(lab(s.pack, ['diff'], s.env).code, 2, 'no snapshot');
  assert.equal(lab(s.pack, ['start', '00-first-run-and-footprint'], s.env).code, 2);
  const none = mk();
  assert.equal(spawnSync(process.execPath, [path.join(s.skeleton, 'bin', 'lab.mjs'), 'list'], { cwd: none, env: { ...process.env, ...s.env }, encoding: 'utf8' }).status, 3);
  assert.equal(lab(s.pack, ['peek', 'bogus'], s.env).code, 2);
});

test('Property 9: read-only commands leave the fake Kiro home hash-identical (validates 6.1, 6.9, 3.5)', () => {
  const s = scratch();
  const k0 = hashTree(s.kh);
  const run = (a) => lab(s.pack, a, s.env);
  run(['doctor']); run(['list']); run(['peek', 'all']); run(['snap']); run(['diff']); run(['restore']);
  run(['start', UNIT]); run(['check']); run(['check', '--json']); run(['lint']); run(['test-pack']); run(['clean']); run(['check', '--clean']);
  assert.equal(hashTree(s.kh), k0);
});

test('peek prints names and counts only, never contents', () => {
  const s = scratch();
  fs.writeFileSync(path.join(s.kh, 'steering', 'unrelated.md'), 'TOP-SECRET-CONTENT');
  const r = lab(s.pack, ['peek', 'steering'], s.env);
  assert.equal(r.code, 0);
  assert.match(r.out, /steering\/: 1 file\(s\)/);
  assert.match(r.out, /unrelated\.md/);
  assert.ok(!r.out.includes('TOP-SECRET'));
});

test('Property 2: for any generated workspace tree and sibling files, clean removes exactly the workspace and a second clean changes nothing (60 seeded cases)', () => {
  seeded(31, 60, (r, i) => {
    const s = scratch();
    const p = packObj(s.pack);
    startUnit(p, UNIT);
    const ws = path.join(p.labDir, 'workspace');
    const put = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
    for (let k = 0; k < 1 + Math.floor(r() * 6); k++) put(path.join(ws, ...Array.from({ length: 1 + Math.floor(r() * 3) }, (_, d) => 'd' + Math.floor(r() * 3) + (d ? '' : 'x')), 'f' + k + '.txt'), 'x'.repeat(Math.floor(r() * 50)));
    put(path.join(p.labDir, 'progress.json'), '{}');
    put(path.join(p.labDir, 'sibling' + i + '.txt'), 'keep');
    put(path.join(s.pack, 'outside.txt'), 'keep');
    const keep = hashTree(s.kh);
    assert.equal(cleanWorkspace(p), true);
    assert.equal(fs.existsSync(ws), false);
    const after = fs.readdirSync(p.labDir).sort();
    assert.deepEqual(after, ['progress.json', 'sibling' + i + '.txt', 'state.json']);
    assert.equal(fs.readFileSync(path.join(s.pack, 'outside.txt'), 'utf8'), 'keep');
    assert.equal(cleanWorkspace(p), false);
    assert.deepEqual(fs.readdirSync(p.labDir).sort(), after);
    assert.equal(hashTree(s.kh), keep);
  });
});
