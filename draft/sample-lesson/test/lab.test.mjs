// Tests for the sample lesson and its engine slice. Run: node --test test/
// Everything happens in throwaway folders under the OS temp folder, with KIRO_HOME pointed at a fake home.
// The real ~/.kiro is never read or written. No dependencies (randomized loops stand in for fast-check).
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  parseFrontMatter, serializeFrontMatter, resolveInside, resolveKiroHome, safeRemove, copyTree, hashTree, walk,
  runChecks, readJson, findProvenance, BANNED, sections, lintUnit, takeSnapshot, diffSnapshots, LabError,
} from '../src/lib.mjs';
import { startUnit, checkUnit, cleanWorkspace, testPack } from '../src/cli.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACK_SRC = path.resolve(HERE, '..');
const KB_SRC = path.resolve(PACK_SRC, '../../.kiro/reference/kiro-knowledge');
const UNIT = '02-steering-house-rules';
const temps = [];
after(() => { for (const t of temps) fs.rmSync(t, { recursive: true, force: true }); });

function mk(prefix = 'kiro-lab-test-') { const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix)); temps.push(d); return d; }
function rnd(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; }

// scratch copy: <root>/draft/sample-lesson (pack, no .lab) and <root>/.kiro/reference/kiro-knowledge (3 files)
function scratch() {
  const root = mk();
  const pack = path.join(root, 'draft', 'sample-lesson');
  fs.mkdirSync(pack, { recursive: true });
  for (const part of ['bin', 'src', 'lessons', 'template', 'pack.json', 'package.json']) {
    const s = path.join(PACK_SRC, part);
    if (fs.statSync(s).isDirectory()) copyTree(s, path.join(pack, part)); else fs.copyFileSync(s, path.join(pack, part));
  }
  const kb = path.join(root, '.kiro', 'reference', 'kiro-knowledge');
  fs.mkdirSync(kb, { recursive: true });
  for (const f of ['06-steering.md', '11-permissions-sandbox-kiroignore.md', '21-config-scopes-and-precedence.md']) fs.copyFileSync(path.join(KB_SRC, f), path.join(kb, f));
  const kh = path.join(root, 'kiro-home');
  for (const d of ['settings', 'steering', 'workspace-roots', 'sessions']) fs.mkdirSync(path.join(kh, d), { recursive: true });
  fs.writeFileSync(path.join(kh, 'settings', 'permissions.yaml'), 'rules: []\n');
  fs.writeFileSync(path.join(kh, 'steering', 'unrelated.md'), 'my global rule\n');
  fs.writeFileSync(path.join(kh, 'sessions', 's1.json'), '{}');
  return { root, pack, kh, env: { KIRO_HOME: kh } };
}
const packObj = (pack) => ({ dir: pack, pack: readJson(path.join(pack, 'pack.json')), labDir: path.join(pack, '.lab') });
const lessonOf = (pack) => readJson(path.join(pack, 'lessons', UNIT, 'lesson.json'));
function lab(pack, args, env, input) {
  const r = spawnSync(process.execPath, [path.join(pack, 'bin', 'lab.mjs'), ...args], { cwd: pack, env: { ...process.env, ...env }, encoding: 'utf8', input });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
const statusOf = (res) => Object.fromEntries(res.results.map((r) => [r.id, r.status]));

// ---------- front matter ----------
test('front matter: byte-zero rule, BOM, CRLF, quotes, arrays, empty block', () => {
  assert.equal(parseFrontMatter('---\ninclusion: always\n---\nbody').startsAtByteZero, true);
  assert.equal(parseFrontMatter('\n---\ninclusion: always\n---\n').startsAtByteZero, false);
  assert.equal(parseFrontMatter(' ---\ninclusion: always\n---\n').startsAtByteZero, false);
  const bom = parseFrontMatter('\ufeff---\ninclusion: always\n---\n');
  assert.equal(bom.bom, true); assert.equal(bom.startsAtByteZero, false); assert.equal(bom.data.inclusion, 'always');
  assert.equal(parseFrontMatter('---\r\ninclusion: manual\r\n---\r\nx').data.inclusion, 'manual');
  assert.deepEqual(parseFrontMatter('---\na: "x y"\nb: [p, q]\n---\n').data, { a: 'x y', b: ['p', 'q'] });
  assert.equal(parseFrontMatter('---\n---\nbody').ok, true);
  assert.equal(parseFrontMatter('no block here').ok, false);
  assert.equal(parseFrontMatter('---\nunterminated: yes\n').ok, false);
});

test('front matter: round trip and prefix property (400 random cases)', () => {
  const r = rnd(7);
  const alpha = 'abcdefghij';
  const word = () => Array.from({ length: 1 + Math.floor(r() * 6) }, () => alpha[Math.floor(r() * alpha.length)]).join('');
  for (let i = 0; i < 400; i++) {
    const data = {};
    for (let k = 0; k < 1 + Math.floor(r() * 4); k++) data['k' + k] = r() < 0.3 ? [word(), word()] : word();
    const text = serializeFrontMatter(data) + 'body';
    const p = parseFrontMatter(text);
    assert.deepEqual(p.data, data);
    assert.equal(p.startsAtByteZero, true);
    const prefix = ['\n', ' ', '\t', '\ufeff', '\n\n '][Math.floor(r() * 5)];
    assert.equal(parseFrontMatter(prefix + text).startsAtByteZero, false);
  }
});

// ---------- path safety ----------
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

test('resolveInside property: any random path either throws or stays inside (1500 cases)', () => {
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

test('KIRO_HOME acceptance rule', () => {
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

// ---------- lesson checks: passing and failing cases ----------
test('starter workspace: required checks fail, s10 passes, s11 skips (design table)', () => {
  const s = scratch();
  const p = packObj(s.pack);
  startUnit(p, UNIT);
  const res = checkUnit(p, s.env);
  assert.equal(res.ok, false);
  const st = statusOf(res);
  for (const id of ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9']) assert.equal(st[id], 'fail', id);
  assert.equal(st.s10, 'pass'); assert.equal(st.s11, 'skip');
  assert.equal(fs.existsSync(path.join(p.labDir, 'progress.json')), false);
});

test('solution overlay: s1 to s10 pass, s11 skips, progress recorded, counts split', () => {
  const s = scratch();
  const p = packObj(s.pack);
  startUnit(p, UNIT);
  copyTree(path.join(s.pack, 'lessons', UNIT, 'solution'), path.join(p.labDir, 'workspace'));
  const res = checkUnit(p, s.env);
  assert.equal(res.ok, true);
  const st = statusOf(res);
  for (let i = 1; i <= 10; i++) assert.equal(st['s' + i], 'pass', 's' + i);
  assert.equal(st.s11, 'skip');
  assert.deepEqual(res.counts, { verified: { pass: 7, total: 7 }, attested: { pass: 3, total: 3 } });
  const prog = readJson(path.join(p.labDir, 'progress.json'));
  assert.deepEqual(Object.keys(prog[UNIT]).sort(), ['attested', 'passedAt', 'verified']);
});

function withSolution(mutate) {
  const s = scratch();
  const p = packObj(s.pack);
  startUnit(p, UNIT);
  const ws = path.join(p.labDir, 'workspace');
  copyTree(path.join(s.pack, 'lessons', UNIT, 'solution'), ws);
  mutate({ ws, s, p });
  return { s, p, res: checkUnit(p, s.env) };
}

test('failing cases: front matter not at byte 0 (blank line, BOM, spaces) fails s2 and names the cause', () => {
  for (const [prefix, word] of [['\n', 'something'], ['\ufeff', 'byte-order'], ['  ', 'something']]) {
    const { res } = withSolution(({ ws }) => {
      const f = path.join(ws, '.kiro/steering/crypt-always.md');
      fs.writeFileSync(f, prefix + fs.readFileSync(f, 'utf8'));
    });
    assert.equal(res.ok, false);
    const s2 = res.results.find((r) => r.id === 's2');
    assert.equal(s2.status, 'fail');
    assert.match(s2.saw.join(' '), new RegExp(word));
  }
});

test('failing cases: wrong inclusion, missing marker, missing file, no front matter', () => {
  let { res } = withSolution(({ ws }) => fs.writeFileSync(path.join(ws, '.kiro/steering/crypt-manual.md'), '---\ninclusion: always\n---\nCRYPT-MANUAL\n'));
  assert.equal(statusOf(res).s5, 'fail');
  assert.match(res.results.find((r) => r.id === 's5').saw.join(' '), /inclusion is "always"/);
  ({ res } = withSolution(({ ws }) => fs.writeFileSync(path.join(ws, '.kiro/steering/crypt-always.md'), '---\ninclusion: always\n---\nno marker\n')));
  assert.equal(statusOf(res).s3, 'fail');
  ({ res } = withSolution(({ ws }) => fs.rmSync(path.join(ws, '.kiro/steering/crypt-manual.md'))));
  assert.deepEqual([statusOf(res).s4, statusOf(res).s5, statusOf(res).s6], ['fail', 'fail', 'fail']);
  ({ res } = withSolution(({ ws }) => fs.writeFileSync(path.join(ws, '.kiro/steering/crypt-always.md'), 'End every answer with CRYPT-ALWAYS\n')));
  assert.equal(statusOf(res).s2, 'fail');
  assert.equal(res.ok, false);
});

test('failing cases: evidence missing or wrong; s9 is advice only', () => {
  let { res } = withSolution(({ ws }) => fs.rmSync(path.join(ws, 'evidence/manual-reply.txt')));
  assert.equal(res.ok, false); assert.equal(statusOf(res).s8, 'fail');
  ({ res } = withSolution(({ ws }) => fs.writeFileSync(path.join(ws, 'evidence/always-reply.txt'), 'plain\nCRYPT-ALWAYS\nCRYPT-MANUAL\n')));
  assert.equal(statusOf(res).s9, 'fail');
  assert.equal(res.ok, true, 'advice-level check must not block a pass');
});

test('failing case: a global steering file mentioning CRYPT- fails s10 (by name and by content), prints names only', () => {
  const byContent = withSolution(({ s }) => fs.writeFileSync(path.join(s.kh, 'steering', 'g.md'), 'secret text CRYPT-ALWAYS here'));
  assert.equal(byContent.res.ok, false);
  const r = byContent.res.results.find((x) => x.id === 's10');
  assert.equal(r.status, 'fail');
  assert.ok(!r.saw.join('|').includes('secret text'), 'content must never be printed');
  const byName = withSolution(({ s }) => fs.writeFileSync(path.join(s.kh, 'steering', 'CRYPT-note.md'), 'x'));
  assert.equal(statusOf(byName.res).s10, 'fail');
});

test('s10 passes when Kiro home folder does not exist', () => {
  const s = scratch();
  const p = packObj(s.pack);
  startUnit(p, UNIT);
  const res = checkUnit(p, { KIRO_HOME: path.join(s.root, 'does-not-exist') });
  assert.equal(statusOf(res).s10, 'pass');
});

test('check path traversal and oversize files fail safely', () => {
  const ws = mk();
  const ctx = { workspace: ws, kiroHome: mk(), snapshot: null };
  const evil = runChecks({ checks: [{ id: 'x', kind: 'verified', type: 'file-exists', path: '../outside.txt', say: 'x' }] }, ctx);
  assert.equal(evil.results[0].status, 'fail');
  assert.match(evil.results[0].saw[0], /path not allowed/);
  fs.writeFileSync(path.join(ws, 'big.txt'), 'a'.repeat(1024 * 1024 + 1));
  const big = runChecks({ checks: [{ id: 'y', kind: 'verified', type: 'file-matches', path: 'big.txt', pattern: 'a', say: 'y' }] }, ctx);
  assert.equal(big.results[0].status, 'fail');
  assert.match(big.results[0].saw[0], /larger than/);
});

test('property: runChecks is deterministic and leaves workspace and fake home unchanged (60 random workspaces)', () => {
  const s = scratch();
  const lesson = lessonOf(s.pack);
  const r = rnd(3);
  const files = ['.kiro/steering/crypt-always.md', '.kiro/steering/crypt-manual.md', 'evidence/always-reply.txt', 'evidence/manual-reply.txt'];
  const texts = ['', 'CRYPT-ALWAYS', 'CRYPT-MANUAL', '---\ninclusion: always\n---\nCRYPT-ALWAYS', '\n---\ninclusion: manual\n---\n', '---\ninclusion: manual\n---\nCRYPT-MANUAL'];
  for (let i = 0; i < 60; i++) {
    const ws = mk();
    for (const f of files) if (r() < 0.7) { fs.mkdirSync(path.dirname(path.join(ws, f)), { recursive: true }); fs.writeFileSync(path.join(ws, f), texts[Math.floor(r() * texts.length)]); }
    const h0 = hashTree(ws), k0 = hashTree(s.kh);
    const a = runChecks(lesson, { workspace: ws, kiroHome: s.kh, snapshot: null });
    const b = runChecks(lesson, { workspace: ws, kiroHome: s.kh, snapshot: null });
    assert.deepEqual(a, b);
    assert.equal(hashTree(ws), h0); assert.equal(hashTree(s.kh), k0);
  }
});

// ---------- undo (clean) ----------
test('clean: removes only the workspace, keeps progress, is idempotent, and the fake Kiro home is unchanged', () => {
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
  assert.equal(spawnSync(process.execPath, [path.join(s.pack, 'bin', 'lab.mjs'), 'list'], { cwd: none, env: { ...process.env, ...s.env }, encoding: 'utf8' }).status, 3);
  assert.equal(lab(s.pack, ['peek', 'bogus'], s.env).code, 2);
});

test('property: read-only commands leave the fake Kiro home hash-identical', () => {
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

test('test-pack proves start, solve and undo against a fake home', () => {
  const s = scratch();
  const r = testPack(packObj(s.pack));
  assert.deepEqual(r, [{ id: UNIT, fails: [] }]);
});

// ---------- lint: format rules ----------
function lintWith(mutateMd, mutateJson) {
  const s = scratch();
  const dir = path.join(s.pack, 'lessons', UNIT);
  if (mutateMd) fs.writeFileSync(path.join(dir, 'lesson.md'), mutateMd(fs.readFileSync(path.join(dir, 'lesson.md'), 'utf8')));
  if (mutateJson) { const j = readJson(path.join(dir, 'lesson.json')); mutateJson(j); fs.writeFileSync(path.join(dir, 'lesson.json'), JSON.stringify(j)); }
  return lintUnit({ unitDir: dir, pack: readJson(path.join(s.pack, 'pack.json')), packDir: s.pack });
}

test('lint accepts the sample lesson with no errors and no overlap warning', () => {
  const r = lintWith();
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.equal(r.notices.length, 1);
});

test('lint rejects format violations', () => {
  const has = (r, re) => assert.ok(r.errors.some((e) => re.test(e)), `expected ${re} in ${JSON.stringify(r.errors)}`);
  has(lintWith((m) => m.replace('## Worked example', '## Example')), /sections must be exactly/);
  has(lintWith((m) => m.replace('## Your turn', '## Temp').replace('## Check yourself', '## Your turn').replace('## Temp', '## Check yourself')), /sections must be exactly/);
  has(lintWith((m) => m.replace(/```markdown[\s\S]*?```\n\n```markdown[\s\S]*?```\n/, '(removed)\n').replace(/```text[\s\S]*?```/, '(removed)')), /fenced code block/);
  has(lintWith((m) => m.replace(/<details>/g, '<div>')), /<details>/);
  has(lintWith((m) => m.replace('{{checks}}', 'none')), /placeholder missing/);
  has(lintWith((m) => '{{checks}}\n\n' + m), /after the Your turn/);
  has(lintWith(null, (j) => { j.scope = 'X'; }), /scope must be/);
  has(lintWith(null, (j) => { delete j.exercises[0].scope; }), /exercises\[0\]\.scope/);
  has(lintWith(null, (j) => { j.checks[0].type = 'magic'; }), /closed set/);
  has(lintWith(null, (j) => { delete j.ledger[0].undo; }), /needs undo and verifiedBy/);
  has(lintWith(null, (j) => { j.ledger[0].verifiedBy = 'zz'; }), /verifiedBy must be a check id/);
  has(lintWith(null, (j) => { j.kb[0].file = 'nope.md'; }), /kb file not found/);
  has(lintWith(null, (j) => { j.kb[0].label = 'UNCERTAIN'; }), /label "UNCERTAIN" not allowed/);
  has(lintWith(null, (j) => { j.uncertainDeps.pop(); }), /cites agents-perms-9 but uncertainDeps/);
  has(lintWith(null, (j) => { j.uncertainDeps.push({ id: 'X99', where: 'x' }); }), /X99 is not cited/);
  has(lintWith(null, (j) => { j.exercises.push({ id: 'ex3', scope: 'G' }); j.ledger.forEach((g) => { g.kind = 'other'; }); }), /scope G without sandbox/);
  has(lintWith((m) => m.replace('- `21-config-scopes-and-precedence.md`', '- (dropped)')), /Sources does not list 21-/);
});

test('lint rejects provenance text in the lesson and warns on 25-word copies from the knowledge base', () => {
  const r = lintWith((m) => m + `\nThis was ${BANNED[2]}.\n`);
  assert.ok(r.errors.some((e) => /provenance text in lesson\.md/.test(e)));
  const kb = fs.readFileSync(path.join(KB_SRC, '06-steering.md'), 'utf8').split(/\s+/).slice(300, 340).join(' ');
  const w = lintWith((m) => m + `\n${kb}\n`);
  assert.ok(w.warnings.some((x) => /25 or more words/.test(x)));
});

test('property: provenance lint is case-insensitive and position-independent (300 cases)', () => {
  const r = rnd(5);
  const neutral = ['steering', 'file', 'house', 'rule', 'crypt', 'kiro', 'marker', 'folder'];
  const body = () => Array.from({ length: 5 + Math.floor(r() * 30) }, () => neutral[Math.floor(r() * neutral.length)]);
  for (let i = 0; i < 300; i++) {
    const w = body();
    assert.deepEqual(findProvenance(w.join(' ')), []);
    const phrase = BANNED[Math.floor(r() * BANNED.length)];
    const cased = r() < 0.5 ? phrase.toUpperCase() : r() < 0.5 ? phrase.toLowerCase() : phrase;
    w.splice(Math.floor(r() * (w.length + 1)), 0, cased);
    assert.ok(findProvenance(w.join(' ')).length >= 1);
  }
});

test('no learner-visible or tool output file contains provenance text (whole pack)', () => {
  const files = walk(PACK_SRC).filter((f) => !f.includes(`${path.sep}test${path.sep}`) && !f.includes(`${path.sep}.lab${path.sep}`) && !f.includes('node_modules') && !/TEST-RESULTS\.md$/.test(f));
  assert.ok(files.length > 15);
  for (const f of files) assert.deepEqual(findProvenance(fs.readFileSync(f, 'utf8')), [], f);
});

test('sections() ignores ## inside fenced blocks', () => {
  assert.deepEqual(sections('## A\n```\n## not\n```\n## B\n').map((x) => x.title), ['A', 'B']);
});

// ---------- shipped .kiro files: formats against the knowledge base ----------
test('lab-guard.json follows the verified hook schema (version v1, trigger in documented list, command action)', () => {
  const j = readJson(path.join(PACK_SRC, 'template/workspace-base/.kiro/hooks/lab-guard.json'));
  const triggers = 'SessionStart SessionEnd Stop SubagentStop PreToolUse PermissionRequest PostToolUse PreTaskExec PostTaskExec PreCompact PostCompact UserPromptSubmit PostFileCreate PostFileSave PostFileDelete Manual'.split(' ');
  assert.equal(j.version, 'v1');
  assert.ok(Array.isArray(j.hooks) && j.hooks.length >= 1);
  const allowed = new Set(['name', 'description', 'trigger', 'matcher', 'action', 'timeout', 'enabled', 'confirm']);
  for (const h of j.hooks) {
    assert.ok(typeof h.name === 'string' && h.name.length > 0);
    assert.ok(triggers.includes(h.trigger), h.trigger);
    assert.ok(['command', 'agent'].includes(h.action.type));
    assert.ok(typeof h.action.command === 'string' && h.action.command.length > 0);
    assert.ok(Number.isInteger(h.timeout) && h.timeout >= 0);
    for (const k of Object.keys(h)) assert.ok(allowed.has(k), `unknown field ${k}`);
    new RegExp(h.matcher);
  }
});

test('tutor agent: Markdown with front matter at byte 0, read-only tools, documented fields only', () => {
  const t = fs.readFileSync(path.join(PACK_SRC, 'template/workspace-base/.kiro/agents/tutor.md'), 'utf8');
  const fm = parseFrontMatter(t);
  assert.equal(fm.startsAtByteZero, true);
  assert.equal(fm.data.name, 'tutor');
  assert.deepEqual(fm.data.tools, ['read']);
  assert.ok(fm.data.description.startsWith('Use when'));
  assert.ok(fm.body.trim().length > 50);
  for (const k of Object.keys(fm.data)) assert.ok(['name', 'description', 'tools', 'welcomeMessage'].includes(k), k);
  assert.ok(!/resources/.test(t), 'no resources path (base folder is not settled)');
});

test('steering files shipped in solution/ pass the lesson front-matter rules and use LF only', () => {
  for (const [f, inc] of [['crypt-always.md', 'always'], ['crypt-manual.md', 'manual']]) {
    const text = fs.readFileSync(path.join(PACK_SRC, 'lessons', UNIT, 'solution/.kiro/steering', f), 'utf8');
    const fm = parseFrontMatter(text);
    assert.equal(fm.startsAtByteZero, true); assert.equal(fm.data.inclusion, inc);
    assert.ok(!text.includes('\r'));
  }
});

// ---------- guard hook script contract (stdin to exit code) ----------
test('lab-guard.mjs: blocks a tool input naming the real Kiro home, allows others and bad input', () => {
  const fakeHome = mk('kiro-lab-guardhome-');
  const script = path.join(PACK_SRC, 'template/workspace-base/.kiro/hooks/lab-guard.mjs');
  const run = (input, extraEnv = {}) => spawnSync(process.execPath, [script], {
    input, encoding: 'utf8', env: { ...process.env, USERPROFILE: fakeHome, HOME: fakeHome, KIRO_HOME: '', ...extraEnv },
  });
  const ev = (tool_input) => JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'fs_write', tool_input });
  const home = fakeHome.replace(/\\/g, '/');
  assert.equal(run(ev({ path: `${home}/.kiro/steering/x.md` })).status, 2);
  assert.equal(run(ev({ path: `${fakeHome}\\.kiro\\steering\\x.md` })).status, 2);
  assert.equal(run(ev({ command: 'type x > ~/.kiro/steering/x.md' })).status, 2);
  assert.match(run(ev({ path: '~/.kiro/a' })).stderr, /Blocked by the lab guard/);
  assert.equal(run(ev({ path: '.kiro/steering/crypt-always.md' })).status, 0);
  assert.equal(run(ev({ path: 'evidence/always-reply.txt' })).status, 0);
  assert.equal(run('not json').status, 0);
  assert.equal(run('').status, 0);
  assert.equal(run(ev({ path: `${home}/.kiro/x` }), { KIRO_HOME: path.join(fakeHome, 'proj', '.lab', 'sandbox', 'kiro-home') }).status, 0);
});
