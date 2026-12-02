// Browser checks: each type passes and fails, runChecks is pure, and the shared validators agree with the command-line ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vfs, HOME_ROOT } from '../web/vfs.mjs';
import { runCheck, runChecks, CHECK_TYPES } from '../web/checks.mjs';
import { TRIGGERS } from '../src/checks.mjs';
import { TRIGGERS as WEB_TRIGGERS, countTasks } from '../web/validators.mjs';
import { seeded } from './helpers.mjs';

const v = (files, home) => new Vfs({ files, home });
const pass = (c, vfs, ctx) => runCheck(c, vfs, ctx).pass;
const GOOD_HOOK = JSON.stringify({ version: 'v1', hooks: [{ name: 'n', trigger: 'UserPromptSubmit', action: { type: 'command', command: 'echo' } }] });
const GOOD_TASKS = '- [ ] 1. a\n\n## Task Dependency Graph\n\n```json\n{ "waves": [ { "id": 0, "tasks": ["1"] } ] }\n```\n';

test('file-exists, file-absent, file-matches with negate and flags', () => {
  const f = v({ 'a.md': 'Hello CRYPT' });
  assert.ok(pass({ type: 'file-exists', path: 'a.md' }, f));
  assert.ok(!pass({ type: 'file-exists', path: 'b.md' }, f));
  assert.ok(pass({ type: 'file-absent', path: 'b.md' }, f));
  assert.ok(pass({ type: 'file-matches', path: 'a.md', pattern: 'crypt', flags: 'i' }, f));
  assert.ok(!pass({ type: 'file-matches', path: 'a.md', pattern: 'crypt' }, f));
  assert.ok(pass({ type: 'file-matches', path: 'a.md', pattern: 'NOPE', negate: true }, f));
  assert.ok(!pass({ type: 'file-matches', path: 'missing.md', pattern: 'x', negate: true }, f), 'a missing file never passes a negated match');
});
test('front-matter must start at byte 0 and match the settings', () => {
  const c = { type: 'front-matter', path: 's.md', equals: { inclusion: 'always' } };
  assert.ok(pass(c, v({ 's.md': '---\ninclusion: always\n---\nbody' })));
  assert.ok(!pass(c, v({ 's.md': '\n---\ninclusion: always\n---\nbody' })), 'blank line first');
  assert.ok(!pass(c, v({ 's.md': '---\ninclusion: manual\n---\n' })));
  assert.ok(!pass(c, v({ 's.md': 'no front matter' })));
});
test('json-valid, json-equals, hook-schema, tasks-format', () => {
  assert.ok(pass({ type: 'json-valid', path: 'h.json' }, v({ 'h.json': GOOD_HOOK })));
  assert.ok(!pass({ type: 'json-valid', path: 'h.json' }, v({ 'h.json': '{' })));
  assert.ok(pass({ type: 'json-equals', path: 'h.json', pointer: '/hooks/0/trigger', value: 'UserPromptSubmit' }, v({ 'h.json': GOOD_HOOK })));
  assert.ok(!pass({ type: 'json-equals', path: 'h.json', pointer: '/hooks/0/trigger', value: 'Stop' }, v({ 'h.json': GOOD_HOOK })));
  assert.ok(pass({ type: 'hook-schema', path: 'h.json' }, v({ 'h.json': GOOD_HOOK })));
  assert.ok(!pass({ type: 'hook-schema', path: 'h.json' }, v({ 'h.json': GOOD_HOOK.replace('UserPromptSubmit', 'PromptSubmit') })));
  assert.ok(pass({ type: 'tasks-format', path: 't.md' }, v({ 't.md': GOOD_TASKS })));
  assert.ok(!pass({ type: 'tasks-format', path: 't.md' }, v({ 't.md': '## Task 1\n' })));
});
test('home-unchanged compares the fake home with the starting snapshot', () => {
  const f = new Vfs({ home: { 'steering/g.md': 'G' }, homeWritable: true });
  const ctx = { homeBase: f.snapshot() };
  assert.ok(pass({ type: 'home-unchanged' }, f, ctx));
  f.write(`${HOME_ROOT}/steering/new.md`, 'x');
  assert.ok(!pass({ type: 'home-unchanged' }, f, ctx));
});
test('unknown types and bad paths fail with a message instead of throwing', () => {
  const r = runCheck({ type: 'nope', path: 'a' }, v({}));
  assert.equal(r.pass, false);
  assert.match(r.saw[0], /unknown check type/);
  assert.equal(runCheck({ type: 'file-exists', path: '../x' }, v({})).pass, false);
});
test('every browser check type is a lesson.json check type or home-unchanged', () => {
  assert.deepEqual(CHECK_TYPES.filter((t) => t !== 'home-unchanged').sort(), ['file-absent', 'file-exists', 'file-matches', 'front-matter', 'hook-schema', 'json-equals', 'json-valid', 'tasks-format']);
  assert.deepEqual(WEB_TRIGGERS, TRIGGERS);
});
test('runChecks: ok needs every required check; advice failures do not block', () => {
  const checks = [{ id: 'a', type: 'file-exists', path: 'a.md', say: 's', hint: 'h' }, { id: 'b', type: 'file-exists', path: 'b.md', required: false, say: 's', hint: 'h' }];
  assert.equal(runChecks(v({ 'a.md': '' }), checks).ok, true);
  assert.equal(runChecks(v({}), checks).ok, false);
});
test('property: runChecks is pure and deterministic over random files', () => {
  const types = [{ type: 'file-exists', path: 'a.md' }, { type: 'front-matter', path: 'a.md', equals: { inclusion: 'always' } }, { type: 'file-matches', path: 'a.md', pattern: 'X' }, { type: 'json-valid', path: 'a.md' }];
  seeded(31, 200, (r) => {
    const pieces = ['---\n', 'inclusion: always\n', '\n', 'X', '{}', '---\n'];
    const text = r() > 0.2 ? Array.from({ length: Math.floor(r() * 6) }, () => pieces[Math.floor(r() * pieces.length)]).join('') : null;
    const f = v(text === null ? {} : { 'a.md': text });
    const before = JSON.stringify(f.toJSON());
    const checks = types.map((t, i) => ({ id: `c${i}`, say: 's', hint: 'h', ...t }));
    assert.deepEqual(runChecks(f, checks), runChecks(f, checks));
    assert.equal(JSON.stringify(f.toJSON()), before, 'checks never write');
  });
});
test('countTasks counts top-level and optional checkbox tasks outside fences and the graph', () => {
  const t = '# Plan\n## Tasks\n- [ ] 1. A\n  - [ ] 1.1 B\n  - [ ]* 1.2 C\n- [x] 2. D\n```\n- [ ] 9. not real\n```\n## Task Dependency Graph\n```json\n{"waves":[{"id":0,"tasks":["1"]}]}\n```\n';
  assert.deepEqual(countTasks(t), { top: 2, optional: 1, total: 4 });
  assert.deepEqual(countTasks('## Task 1\nnothing'), { top: 0, optional: 0, total: 0 });
});