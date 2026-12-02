// Practice actions: review flow, edit and undo, saved permission rules, and the footprint diff with its restore rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vfs, HOME_ROOT } from '../web/vfs.mjs';
import { reviewFlow, applyEdit, undoEdit, answerPrompt, ruleFor, formatDiff, restorePlan, restoreOne, PRACTICE_HASH } from '../web/actions.mjs';
import { seeded } from './helpers.mjs';
test('review flow: no mode menu applies at once; supervised waits; accept applies; no mode asks first', () => {
  assert.equal(reviewFlow(false, ''), 'apply');
  assert.equal(reviewFlow(true, 'supervised'), 'pending');
  assert.equal(reviewFlow(true, 'accept'), 'apply');
  assert.equal(reviewFlow(true, ''), 'choose-mode');
});
test('applyEdit then undoEdit restores a new file (removed) and an old file (rewritten)', () => {
  const v = new Vfs({ files: { 'a.txt': 'one' } });
  const made = applyEdit(v, { path: 'hello.txt', content: 'ghost\n' });
  assert.deepEqual([made.created, made.before], [true, null]);
  undoEdit(v, made);
  assert.ok(!v.exists('hello.txt'));
  const ch = applyEdit(v, { path: 'a.txt', content: 'two' });
  assert.deepEqual([ch.created, ch.before, v.read('a.txt')], [false, 'one', 'two']);
  undoEdit(v, ch);
  assert.equal(v.read('a.txt'), 'one');
});
test('Allow and Deny save nothing; this session saves no file; all workspaces and this workspace save in the home', () => {
  const v = new Vfs({ home: { 'settings/crypt.txt': 'keep' }, homeWritable: true });
  const snap = v.snapshot();
  for (const choice of ['allow', 'deny']) assert.deepEqual(answerPrompt(v, { choice, command: 'node -v' }).saved, []);
  const s = answerPrompt(v, { choice: 'always-allow', scope: 'session', command: 'node -v' });
  assert.deepEqual([s.saved, s.session], [[], 'allow']);
  assert.deepEqual(v.diff(snap), { added: [], removed: [], changed: [] });
  assert.deepEqual(answerPrompt(v, { choice: 'always-allow', scope: 'all', command: 'node -v' }).saved, [`${HOME_ROOT}/settings/permissions.yaml`]);
  assert.deepEqual(answerPrompt(v, { choice: 'always-deny', scope: 'workspace', command: 'node -p 1' }).saved, [`${HOME_ROOT}/workspace-roots/${PRACTICE_HASH}/permissions.yaml`]);
  assert.equal(v.diff(snap).added.length, 2);
});
test('a read-only practice home never changes, and says where the rule would go', () => {
  const v = new Vfs({ home: { 'settings/crypt.txt': 'keep' } });
  const snap = v.snapshot();
  const r = answerPrompt(v, { choice: 'always-allow', scope: 'all', command: 'x' });
  assert.deepEqual(r.saved, []);
  assert.match(r.note, /~\/\.kiro\/settings\/permissions\.yaml/);
  assert.deepEqual(v.diff(snap), { added: [], removed: [], changed: [] });
});
test('ruleFor reads saved rules and session answers; deny beats allow', () => {
  const v = new Vfs({ homeWritable: true });
  assert.equal(ruleFor(v, {}, 'x'), null);
  answerPrompt(v, { choice: 'always-allow', scope: 'all', command: 'x' });
  assert.equal(ruleFor(v, {}, 'x'), 'allow');
  assert.equal(ruleFor(v, {}, 'y'), null);
  assert.equal(ruleFor(v, { y: 'allow' }, 'y'), 'allow');
  answerPrompt(v, { choice: 'always-deny', scope: 'workspace', command: 'x' });
  assert.equal(ruleFor(v, {}, 'x'), 'deny');
});
test('formatDiff keeps the command-line shape; restore deletes only added paths', () => {
  const v = new Vfs({ home: { 'settings/crypt-setting.txt': 'keep' }, homeWritable: true });
  const snap = v.snapshot();
  assert.equal(formatDiff(v.diff(snap)), 'added: 0\nchanged: 0\nremoved: 0\n');
  v.write(`${HOME_ROOT}/steering/crypt-decoy.md`, 'CRYPT-DECOY');
  v.write(`${HOME_ROOT}/settings/crypt-setting.txt`, 'changed');
  assert.equal(formatDiff(v.diff(snap)), 'added: 1\n  steering/crypt-decoy.md\nchanged: 1\n  settings/crypt-setting.txt\nremoved: 0\n');
  assert.deepEqual(restorePlan(v.diff(snap)).map((r) => r.action), ['would delete', 'blocked']);
  assert.equal(restoreOne(v, snap, `${HOME_ROOT}/settings/crypt-setting.txt`).ok, false);
  assert.equal(v.read(`${HOME_ROOT}/settings/crypt-setting.txt`), 'changed');
  assert.equal(restoreOne(v, snap, `${HOME_ROOT}/steering/crypt-decoy.md`).ok, true);
  v.write(`${HOME_ROOT}/settings/crypt-setting.txt`, 'keep');
  assert.deepEqual(v.diff(snap), { added: [], removed: [], changed: [] });
});
test('property: undoEdit after applyEdit always restores the files; prompts that are not Always-with-a-saved-scope never change the home', () => {
  seeded(97, 300, (r) => {
    const files = { 'a.txt': 'one', 'b.txt': 'two' };
    const v = new Vfs({ files, home: { 'settings/s.txt': 'x' }, homeWritable: true });
    const before = JSON.stringify(v.toJSON());
    const path = ['a.txt', 'new.txt', 'dir/c.txt'][Math.floor(r() * 3)];
    undoEdit(v, applyEdit(v, { path, content: `v${r()}` }));
    assert.equal(JSON.stringify(v.toJSON()), before);
    const snap = v.snapshot();
    const choice = ['allow', 'deny', 'always-allow', 'always-deny'][Math.floor(r() * 4)];
    const scope = choice.startsWith('always') ? ['session', 'all', 'workspace'][Math.floor(r() * 3)] : undefined;
    answerPrompt(v, { choice, scope, command: 'c' });
    const changed = v.diff(snap).added.length + v.diff(snap).changed.length > 0;
    assert.equal(changed, choice.startsWith('always') && scope !== 'session');
  });
});
