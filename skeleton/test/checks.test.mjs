import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runChecks } from '../src/checks.mjs';
import { startUnit, checkUnit } from '../src/cli.mjs';
import { copyTree, readJson } from '../src/fsguard.mjs';
import { hashTree } from '../src/snapshot.mjs';
import { mk, rnd, scratch, packObj, lessonOf, statusOf, UNIT } from './helpers.mjs';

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

test('Property 5: check purity and determinism, workspace and fake home stay hash-identical (60 seeded workspaces; validates 3.1, 3.5)', () => {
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
