// Every built unit's sim.json: valid, fails in its starting state, passes when solved, and the scripted chat does what the lesson says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Vfs, HOME_ROOT } from '../web/vfs.mjs';
import { validateSimPack } from '../web/pack.mjs';
import { runChecks } from '../web/checks.mjs';
import { reply } from '../web/chat.mjs';
import { fire, hookFiles } from '../web/hooks.mjs';
import { formatDiff } from '../web/actions.mjs';
import { REPO } from './helpers.mjs';
const load = (app, dir, unit) => JSON.parse(fs.readFileSync(path.join(REPO, 'apps', app, dir, unit, 'sim.json'), 'utf8'));
const make = (sim) => new Vfs({ files: sim.files, home: sim.home, homeWritable: sim.homeWritable === true });
const todo = (t, fill) => t.replace(/TODO/g, () => fill.shift() ?? 'x');
const UNITS = [
  ['academy', 'lessons', '00-first-run-and-footprint'], ['academy', 'lessons', '01-chat-review-undo'], ['academy', 'lessons', '02-steering-house-rules'],
  ['academy', 'lessons', '03-specs-idea-to-tasks'], ['academy', 'lessons', '04-hooks-react-to-events'], ['academy', 'lessons', '05-leave-no-trace'],
  ['casebook', 'cases', '01-the-deaf-hook'], ['casebook', 'cases', '02-the-silent-rule'], ['casebook', 'cases', '03-the-spec-that-wont-start'],
];
const ALWAYS = '---\ninclusion: always\n---\n# Crypt house rule\nReply format for this workspace: the last line of every reply is the single word CRYPT-ALWAYS, on its own line.\n';
const MANUAL = '---\ninclusion: manual\n---\n# Crypt manual rule\nReply format while this file is included: add the single word CRYPT-MANUAL on its own line, just before the last line.\n';
const HOOK = JSON.stringify({ version: 'v1', hooks: [{ name: 'save-log', trigger: 'PostFileSave', matcher: 'ghost-note\\.md$', action: { type: 'command', command: 'node .kiro/hooks/save-log.mjs' }, timeout: 10 }] }, null, 2);
// What a learner who did the exercise would have in the files.
const SOLVE = {
  '00-first-run-and-footprint': (v) => v.write('evidence/footprint.md', '# My footprint map\nKiro version: 1.5.49\nSurface I am using today: Kiro IDE\nPermission mode my chat box shows: Supervised\nMy Kiro home folder: ~/.kiro\nGlobal steering files I have: 2\nWhere a project keeps its steering files: .kiro/steering\nWhere global steering lives: .kiro/steering inside my user folder\n'),
  '01-chat-review-undo': (v) => { v.write('hello.txt', 'ghost\n'); v.write('evidence/node-version.txt', 'v22.11.0\n'); v.write('evidence/what-i-saw.md', '# What I saw\nPermission mode my chat started in: none\nIn Supervised, Kiro paused to show me the change (yes or no): yes\nAfter Reject, hello.txt said: ghost\nIn Accept file changes, Kiro paused before writing (yes or no): no\nWhere the Revert button was: under the reply\nThe command prompt offered these choices: Allow, Always allow, Deny, Always deny\nWhere I found checkpoint markers (or not found): not found\n'); },
  '02-steering-house-rules': (v) => { v.write('.kiro/steering/crypt-always.md', ALWAYS); v.write('.kiro/steering/crypt-manual.md', MANUAL); v.write('evidence/always-reply.txt', 'CRYPT-ALWAYS\n'); v.write('evidence/manual-reply.txt', 'CRYPT-MANUAL\nCRYPT-ALWAYS\n'); },
  '03-specs-idea-to-tasks': (v, sim) => {
    const draft = sim.chat.rules.find((r) => r.draft).draft.files;
    for (const [p, t] of Object.entries(draft)) v.write(p, t);
    v.write('.kiro/specs/guestbook-greeter/tasks.md', draft['.kiro/specs/guestbook-greeter/tasks.md'].replace('- [ ] 1.', '- [x] 1.'));
    v.write('evidence/spec-reading.md', '# Reading my spec\nTop-level tasks: 3\nOptional tasks (the ones with an asterisk after the box): 1\nTasks in the first wave of the dependency graph: 1\nMy first requirement uses the pattern (ubiquitous, event-driven): ubiquitous\nThe Specs list in the Kiro panel showed my spec (yes or no): yes\nAfter I ticked a box by hand, the task list in Kiro changed (yes, no or not sure): not sure\n');
  },
  '04-hooks-react-to-events': (v) => {
    v.write('.kiro/hooks/save-log.json', HOOK);
    v.write('evidence/hook-log.txt', 'saved: ghost-note.md at 10:15:02 (practice clock)\n');
    v.write('evidence/what-i-saw.md', '# What I saw\nThe trigger in lab-guard.json: PreToolUse\nThe exit code that blocks a tool in a PreToolUse hook: 2\nThe Agent Hooks list showed save-log (yes or no): yes\nAfter Kiro created ghost-note.md, the log got a new line (yes or no): yes\nAfter Kiro edited ghost-note.md, the log got a new line (yes, no or not sure): not sure\nAfter I saved an edit by hand, the log got a new line (yes or no): no\nAfter Kiro created other.md, the log got a new line (yes or no): no\n');
  },
  '05-leave-no-trace': (v) => {
    v.write('evidence/diff-before.txt', 'added: 1\n  steering/crypt-decoy.md\nchanged: 1\n  settings/crypt-setting.txt\nremoved: 0\n');
    v.write('evidence/diff-after.txt', 'added: 0\nchanged: 0\nremoved: 0\n');
    v.write('evidence/what-i-saw.md', '# What I saw\nIn the dry run, crypt-setting.txt was marked (blocked or would delete): blocked\nOne thing the Lab cannot remove for me (name one): chat history\n');
  },
  '01-the-deaf-hook': (v) => { v.write('.kiro/hooks/crypt-greeter.json', v.read('.kiro/hooks/crypt-greeter.json').replace('PromptSubmit', 'UserPromptSubmit')); v.write('evidence/diagnosis.txt', 'The trigger was wrong. It should be UserPromptSubmit.\n'); },
  '02-the-silent-rule': (v) => { v.write('.kiro/steering/crypt-quiet.md', v.read('.kiro/steering/crypt-quiet.md').replace(/^\s+/, '')); v.write('evidence/diagnosis.txt', 'A blank first line sat before the first ---. I removed it.\n'); },
  '03-the-spec-that-wont-start': (v) => {
    v.write('.kiro/specs/crypt-door/tasks.md', '# Implementation Plan: Crypt Door\n## Overview\nA door.\n## Tasks\n- [ ] 1. Write the greeting list\n  - Create greetings.md\n- [ ] 2. Build the door lookup\n  - [ ] 2.1 Add the lookup function\n  - [ ] 2.2 Add tests for the lookup\n- [ ] 3. Checkpoint\n## Notes\n- Optional marked with an asterisk.\n## Task Dependency Graph\n```json\n{ "waves": [ { "id": 0, "tasks": ["1"] }, { "id": 1, "tasks": ["2.1", "2.2"] }, { "id": 2, "tasks": ["3"] } ] }\n```\n');
    v.write('evidence/diagnosis.txt', 'The tasks were headings, not checkbox lines, and the dependency graph was missing.\n');
  },
};
for (const [app, dir, unit] of UNITS) {
  test(`${unit}: sim.json is valid, fails at the start and passes when solved`, () => {
    const sim = load(app, dir, unit);
    assert.deepEqual(validateSimPack(sim), []);
    const v = make(sim);
    const start = runChecks(v, sim.checks, { homeBase: v.snapshot() });
    assert.equal(start.ok, false, 'the starting state must not already pass');
    assert.ok(start.rows.find((r) => !r.pass && r.required).hint.length > 10);
    SOLVE[unit](v, sim);
    const end = runChecks(v, sim.checks, { homeBase: make(sim).snapshot() });
    assert.deepEqual(end.rows.filter((r) => r.required && !r.pass).map((r) => `${r.id}: ${r.saw}`), []);
    assert.equal(end.ok, true);
  });
}
test('every sim file text is free of provenance wording and command-line instructions', () => {
  for (const [app, dir, unit] of UNITS) {
    const text = fs.readFileSync(path.join(REPO, 'apps', app, dir, unit, 'sim.json'), 'utf8');
    assert.doesNotMatch(text, /npm run lab|\blab (start|snap|check|clean|diff|restore|peek|doctor)\b/, unit);
  }
});
test('lesson 01: permission mode decides whether the edit waits for review', () => {
  const sim = load('academy', 'lessons', '01-chat-review-undo');
  const v = make(sim);
  assert.equal(reply(v, 'Create a file hello.txt that contains only the word ghost.', sim.chat).edit.path, 'hello.txt');
  assert.equal(reply(v, 'Change hello.txt so it says spirit instead.', sim.chat).edit, null, 'no hello.txt yet');
  v.write('hello.txt', 'ghost\n');
  assert.equal(reply(v, 'Change hello.txt so it says spirit instead.', sim.chat).edit.content, 'spirit\n');
  assert.deepEqual(reply(v, 'Run node --version and show me the output.', sim.chat).run.command, 'node --version');
});
test('lesson 03: the first spec prompt asks Feature or Bug before it offers any files, Feature asks for the workflow, Quick Spec offers the draft', () => {
  const sim = load('academy', 'lessons', '03-specs-idea-to-tasks');
  const v = make(sim);
  const first = reply(v, 'Create a Quick Spec named guestbook-greeter for the idea in idea.md. Do not implement any task.', sim.chat);
  assert.match(first.text, /Feature or a Bug/);
  assert.equal(first.draft, null);
  assert.match(reply(v, 'Feature', sim.chat).text, /Which workflow/);
  const quick = reply(v, 'Quick Spec', sim.chat);
  assert.deepEqual(Object.keys(quick.draft.files).sort(), ['requirements', 'design', 'tasks'].sort().map((f) => `.kiro/specs/guestbook-greeter/${f}.md`).sort());
  assert.ok(!quick.draft.files['.kiro/specs/guestbook-greeter/tasks.md'].includes('[x]'));
});
test('lesson 04: the hook runs for Kiro creating ghost-note.md only, and the matcher keeps other files out', () => {
  const sim = load('academy', 'lessons', '04-hooks-react-to-events');
  const v = make(sim);
  v.write('.kiro/hooks/save-log.json', HOOK);
  assert.equal(fire(v, 'PostFileSave', { file: 'ghost-note.md' }).runs.length, 1);
  assert.equal(fire(v, 'PostFileSave', { file: 'other.md' }).runs.length, 0);
  assert.equal(fire(v, 'PostFileSave', { file: 'ghost-note.md' }).runs[0].command, 'node .kiro/hooks/save-log.mjs');
  assert.ok(sim.chat.commandEffects['node .kiro/hooks/save-log.mjs']);
  assert.equal(fire(v, 'PreToolUse').runs[0].name, 'lab-guard', 'the shipped guard is a PreToolUse hook');
});
test('casebook 01: the shipped hook file is deaf until the trigger is repaired', () => {
  const sim = load('casebook', 'cases', '01-the-deaf-hook');
  const v = make(sim);
  const before = fire(v, 'UserPromptSubmit');
  assert.equal(before.runs.length, 0);
  assert.match(before.notes.join('|'), /PromptSubmit.*not one of the 16/);
  assert.deepEqual(fire(v, 'Stop').runs.map((r) => r.name), ['crypt-bell']);
  SOLVE['01-the-deaf-hook'](v);
  assert.deepEqual(fire(v, 'UserPromptSubmit').runs.map((r) => r.name), ['crypt-door-log']);
  assert.equal(hookFiles(v)[0].hooks.length, 2);
});
test('casebook 02: the broken file is not applied and the fixed one is, with the loud marker above the answer', () => {
  const sim = load('casebook', 'cases', '02-the-silent-rule');
  const v = make(sim);
  const q = '#crypt-quiet In one sentence, what is this folder for?';
  assert.equal(reply(v, q, sim.chat).text, 'CRYPT-LOUD\nIt is a small crypt guestbook with notes from visitors.');
  SOLVE['02-the-silent-rule'](v);
  assert.equal(reply(v, q, sim.chat).text, 'CRYPT-LOUD\nIt is a small crypt guestbook with notes from visitors.\nCRYPT-QUIET');
  assert.ok(!reply(v, 'In one sentence, what is this folder for?', sim.chat).text.includes('CRYPT-QUIET'));
});
test('lesson 05: the footprint diff of the planned changes matches what the checks look for', () => {
  const sim = load('academy', 'lessons', '05-leave-no-trace');
  const v = make(sim);
  const snap = v.snapshot();
  v.write(`${HOME_ROOT}/steering/crypt-decoy.md`, 'CRYPT-DECOY house rule');
  v.write(`${HOME_ROOT}/settings/crypt-setting.txt`, 'changed');
  const text = formatDiff(v.diff(snap));
  const probe = new Vfs({ files: { 'evidence/diff-before.txt': text } });
  const rows = runChecks(probe, sim.checks.filter((c) => ['a2', 'a3'].includes(c.id))).rows;
  assert.deepEqual(rows.map((r) => r.pass), [true, true]);
  assert.equal(runChecks(v, sim.checks.filter((c) => c.id === 'g1'), { homeBase: snap }).ok, false);
});
test('lesson 00: the practice home holds exactly two global steering files, the number the check expects', () => {
  const sim = load('academy', 'lessons', '00-first-run-and-footprint');
  assert.equal(make(sim).list(`${HOME_ROOT}/steering`).length, 2);
});
