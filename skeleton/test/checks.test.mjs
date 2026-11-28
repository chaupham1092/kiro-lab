import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runChecks } from '../src/checks.mjs';
import { startUnit, checkUnit } from '../src/cli.mjs';
import { copyTree, readJson } from '../src/fsguard.mjs';
import { hashTree } from '../src/snapshot.mjs';
import { mk, rnd, scratch, packObj, lessonOf, statusOf, UNIT, REPO } from './helpers.mjs';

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


// ---- task 7.1: json-valid, json-equals, hook-schema, tasks-format ----
import { runCheck, TRIGGERS } from '../src/checks.mjs';
import { validateLesson, CHECK_TYPES } from '../src/schema.mjs';

const HOOK_OK = { version: 'v1', hooks: [{ name: 'h', trigger: 'PostFileSave', action: { type: 'command', command: 'node x.mjs' }, timeout: 5 }] };
const TASKS_OK = '# Implementation Plan: X\n\n## Tasks\n\n- [ ] 1. A\n  - [x] 1.1 B\n  - [ ]* 1.2 C\n\n## Task Dependency Graph\n\n```json\n{ "waves": [ { "id": 0, "tasks": ["1"] } ] }\n```\n';
const put = (ws, rel, text) => { fs.mkdirSync(path.dirname(path.join(ws, rel)), { recursive: true }); fs.writeFileSync(path.join(ws, rel), typeof text === 'string' ? text : JSON.stringify(text)); };
const run = (ws, c) => runCheck(c, { workspace: ws, kiroHome: ws, snapshot: null }).status;

test('closed set now lists the four new check types', () => {
  for (const t of ['json-valid', 'json-equals', 'hook-schema', 'tasks-format']) assert.ok(CHECK_TYPES.includes(t), t);
  assert.equal(TRIGGERS.length, 16);
});

test('json-valid: pass, invalid, missing, BOM tolerated', () => {
  const ws = mk();
  put(ws, 'a.json', { a: 1 }); put(ws, 'bad.json', '{ nope'); put(ws, 'bom.json', '\uFEFF{"a":1}');
  assert.equal(run(ws, { type: 'json-valid', path: 'a.json' }), 'pass');
  assert.equal(run(ws, { type: 'json-valid', path: 'bad.json' }), 'fail');
  assert.equal(run(ws, { type: 'json-valid', path: 'none.json' }), 'fail');
  assert.equal(run(ws, { type: 'json-valid', path: 'bom.json' }), 'pass');
});

test('json-equals: RFC 6901 pointers, escapes, deep equality, whole document', () => {
  const ws = mk();
  put(ws, 'd.json', { a: { b: [1, { c: 'x' }] }, 'k/l': 1, 'm~n': 2, e: '' });
  const eq = (pointer, value) => run(ws, { type: 'json-equals', path: 'd.json', pointer, value });
  assert.equal(eq('/a/b/1/c', 'x'), 'pass');
  assert.equal(eq('/a/b', [1, { c: 'x' }]), 'pass');
  assert.equal(eq('/k~1l', 1), 'pass');
  assert.equal(eq('/m~0n', 2), 'pass');
  assert.equal(eq('/e', ''), 'pass');
  assert.equal(eq('', { a: { b: [1, { c: 'x' }] }, 'k/l': 1, 'm~n': 2, e: '' }), 'pass');
  assert.equal(eq('/a/b/1/c', 'y'), 'fail');
  assert.equal(eq('/a/b', [1]), 'fail');
  assert.equal(eq('/a/zzz', 1), 'fail');
  assert.equal(eq('/a/b/9', 1), 'fail');
  assert.equal(eq('no-slash', 1), 'fail');
});

test('hook-schema: valid file passes; each rule can fail', () => {
  const ws = mk();
  const h = (mut) => { const o = JSON.parse(JSON.stringify(HOOK_OK)); mut(o); put(ws, 'h.json', o); return run(ws, { type: 'hook-schema', path: 'h.json' }); };
  assert.equal(h(() => {}), 'pass');
  assert.equal(h((o) => { o.version = 'v2'; }), 'fail');
  assert.equal(h((o) => { o.hooks = []; }), 'fail');
  assert.equal(h((o) => { o.hooks[0].name = ''; }), 'fail');
  assert.equal(h((o) => { o.hooks[0].trigger = 'FileSave'; }), 'fail');
  assert.equal(h((o) => { o.hooks[0].action.type = 'shell'; }), 'fail');
  assert.equal(h((o) => { o.hooks[0].timeout = -1; }), 'fail');
  assert.equal(h((o) => { o.hooks[0].timeout = 1.5; }), 'fail');
  assert.equal(h((o) => { o.hooks[0].action = { type: 'agent', prompt: 'p' }; delete o.hooks[0].timeout; }), 'pass');
  for (const t of TRIGGERS) assert.equal(h((o) => { o.hooks[0].trigger = t; }), 'pass', t);
  put(ws, 'h.json', '[]'); assert.equal(run(ws, { type: 'hook-schema', path: 'h.json' }), 'fail');
});

test('tasks-format: valid passes; heading, bad checkbox, missing or empty graph fail', () => {
  const ws = mk();
  const t = (text) => { put(ws, 't.md', text); return run(ws, { type: 'tasks-format', path: 't.md' }); };
  assert.equal(t(TASKS_OK), 'pass');
  assert.equal(t(TASKS_OK.replace('- [ ] 1. A', '## Task 1\n- [ ] 1. A')), 'fail');
  assert.equal(t(TASKS_OK.replace('[x]', '[X]')), 'fail');
  assert.equal(t(TASKS_OK.replace(/## Task Dependency Graph[\s\S]*$/, '')), 'fail');
  assert.equal(t(TASKS_OK.replace('"waves": [ { "id": 0, "tasks": ["1"] } ]', '"waves": []')), 'fail');
  assert.equal(t(TASKS_OK.replace('```json', '```text')), 'fail');
  assert.equal(t('# Implementation Plan: X\n\n## Task Dependency Graph\n\n```json\n{"waves":[{"id":0,"tasks":["1"]}]}\n```\n'), 'fail');
});

test('the repo spec tasks files pass tasks-format (lab-engine spec)', () => {
  const dir = path.join(REPO, '.kiro', 'specs', 'lab-engine');
  assert.equal(runCheck({ type: 'tasks-format', path: 'tasks.md' }, { workspace: dir, kiroHome: dir }).status, 'pass');
});

test('schema: new types need a path, json-equals needs pointer and value', () => {
  const l = JSON.parse(JSON.stringify(lessonOf(scratch().pack)));
  const base = { id: 'n1', kind: 'verified', say: 'x' };
  l.checks = [{ ...base, type: 'json-valid' }];
  assert.ok(validateLesson(l).some((e) => e.includes('path')));
  l.checks = [{ ...base, type: 'json-equals', path: 'a.json' }];
  assert.ok(validateLesson(l).some((e) => e.includes('pointer')));
  l.checks = [{ ...base, type: 'json-equals', path: 'a.json', pointer: '/a', value: 1 }];
  assert.deepEqual(validateLesson(l).filter((e) => e.startsWith('checks')), []);
});

test('Property 1 (lab-engine): purity and determinism for the four new types over 60 seeded workspaces (validates 1.5)', () => {
  const s = scratch();
  const r = rnd(11);
  const texts = ['', '{ bad', '{"a":1}', JSON.stringify(HOOK_OK), TASKS_OK, '- [X] 1. A\n', '## Task 1\n'];
  const checks = [
    { id: 'a', kind: 'verified', say: 'x', type: 'json-valid', path: 'f.txt' },
    { id: 'b', kind: 'verified', say: 'x', type: 'json-equals', path: 'f.txt', pointer: '/a', value: 1 },
    { id: 'c', kind: 'verified', say: 'x', type: 'hook-schema', path: 'f.txt' },
    { id: 'd', kind: 'verified', say: 'x', type: 'tasks-format', path: 'f.txt' },
  ];
  for (let i = 0; i < 60; i++) {
    const ws = mk();
    if (r() < 0.85) put(ws, 'f.txt', texts[Math.floor(r() * texts.length)]);
    const h0 = hashTree(ws), k0 = hashTree(s.kh);
    const a = runChecks({ checks }, { workspace: ws, kiroHome: s.kh, snapshot: null });
    const b = runChecks({ checks }, { workspace: ws, kiroHome: s.kh, snapshot: null });
    assert.deepEqual(a, b);
    assert.equal(hashTree(ws), h0); assert.equal(hashTree(s.kh), k0);
  }
});