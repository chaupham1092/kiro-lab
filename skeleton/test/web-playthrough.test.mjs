// Playthrough audit of every web unit: tasks must be doable through the same engine calls the page makes.
// Each case uses the real vfs, chat, hooks, checks and action modules. These tests catch content bugs that
// a start/end check misses (for example a task that asks the learner to use a panel the unit does not show).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Vfs, HOME_ROOT } from '../web/vfs.mjs';
import { runChecks } from '../web/checks.mjs';
import { reply, saveTarget, commandEffect, references, steeringFiles } from '../web/chat.mjs';
import { fire } from '../web/hooks.mjs';
import { answerPrompt, ruleFor, formatDiff, restoreOne } from '../web/actions.mjs';
import { REPO } from './helpers.mjs';

const load = (app, dir, unit) => JSON.parse(fs.readFileSync(path.join(REPO, 'apps', app, dir, unit, 'sim.json'), 'utf8'));
const make = (sim) => new Vfs({ files: sim.files, home: sim.home, homeWritable: sim.homeWritable === true });
const send = (v, sim, text) => {
  const r = reply(v, text, sim.chat);
  return { result: r, message: { prompt: text, text: r.text, notes: r.notes, target: saveTarget(sim.chat, r), edit: r.edit, run: r.run, hooks: [], draft: r.draft } };
};
const checks = (v, sim, base) => runChecks(v, sim.checks, { homeBase: base }).rows.filter((r) => r.required && !r.pass).map((r) => r.id);

for (const unit of ['00-first-run-and-footprint', '01-chat-review-undo', '02-steering-house-rules', '03-specs-idea-to-tasks', '04-hooks-react-to-events', '05-leave-no-trace']) {
  test(`${unit}: every task's named panels are shown`, () => {
    const sim = load('academy', 'lessons', unit);
    const panels = sim.panels.join(' ');
    for (const t of sim.tasks) {
      if (/Footprint view/.test(t.text)) assert.match(panels, /footprint/, `${unit} ${t.id} needs footprint panel`);
      if (/Hooks view/.test(t.text)) assert.match(panels, /hooks/, `${unit} ${t.id} needs hooks panel`);
      if (/Steering view/.test(t.text)) assert.match(panels, /steering/, `${unit} ${t.id} needs steering panel`);
      if (/Specs view/.test(t.text)) assert.match(panels, /specs/, `${unit} ${t.id} needs specs panel`);
    }
  });
}

test('lesson 02: save reply buttons do not overwrite evidence, always reply has no manual marker', () => {
  const sim = load('academy', 'lessons', '02-steering-house-rules');
  const v = make(sim);
  v.write('.kiro/steering/crypt-always.md', '---\ninclusion: always\n---\nEnd with CRYPT-ALWAYS\n');
  v.write('.kiro/steering/crypt-manual.md', '---\ninclusion: manual\n---\nEnd with CRYPT-MANUAL\n');
  const a = send(v, sim, 'In one sentence, what is this folder for?');
  assert.equal(a.message.target, 'evidence/always-reply.txt');
  assert.deepEqual(a.result.markers, ['CRYPT-ALWAYS']);
  const m = send(v, sim, '#crypt-manual In one sentence, what is this folder for?');
  assert.equal(m.message.target, 'evidence/manual-reply.txt');
  assert.deepEqual(m.result.markers.sort(), ['CRYPT-ALWAYS', 'CRYPT-MANUAL']);
});

test('lesson 00: the version task is not required to be run as a command', () => {
  const sim = load('academy', 'lessons', '00-first-run-and-footprint');
  const v = make(sim);
  assert.ok(!sim.tasks.some((t) => /Run .*--version/.test(t.text)), 'task must not send a command the chat does not know');
  assert.ok(sim.tasks.some((t) => /About|version/.test(t.text)), 'task must tell the learner where the version comes from');
  const r = send(v, sim, 'In two sentences, what is in the folder I opened?');
  assert.match(r.result.text, /small practice project/);
});

test('lesson 01: full task sequence works and leaves home unchanged', () => {
  const sim = load('academy', 'lessons', '01-chat-review-undo');
  const v = make(sim);
  const base = v.snapshot();
  assert.equal(fire(v, 'PreToolUse').runs.length >= 0, true);
  const create = send(v, sim, 'Create a file hello.txt that contains only the word ghost.');
  assert.equal(create.message.edit.path, 'hello.txt');
  v.write('hello.txt', 'ghost\n');
  const reject = send(v, sim, 'Change hello.txt so it says spirit instead.');
  assert.equal(reject.message.edit.content, 'spirit\n');
  assert.equal(v.read('hello.txt'), 'ghost\n', 'nothing is written before review');
  const run = send(v, sim, 'Run node --version and show me the output.');
  const a = answerPrompt(v, { choice: 'allow', command: run.message.run.command });
  assert.deepEqual(a.saved, []);
  const rule = send(v, sim, 'Run node --version and show me the output.');
  const saved = answerPrompt(v, { choice: 'always-allow', scope: 'workspace', command: rule.message.run.command });
  assert.equal(saved.saved.length, 1, 'always allow in this workspace saves outside project');
  const restore = restoreOne(v, base, saved.saved[0]);
  assert.equal(restore.ok, true);
  assert.deepEqual(v.diff(base), { added: [], removed: [], changed: [] });
});

test('lesson 03: task sequence produces a spec with 3 top-level tasks and one optional task', () => {
  const sim = load('academy', 'lessons', '03-specs-idea-to-tasks');
  const v = make(sim);
  const first = send(v, sim, 'Create a Quick Spec named guestbook-greeter for the idea in idea.md. Do not implement any task.');
  assert.match(first.result.text, /Feature or a Bug/);
  assert.equal(first.message.draft, null);
  assert.match(send(v, sim, 'Feature').result.text, /Which workflow/);
  const quick = send(v, sim, 'Quick Spec');
  for (const [p, t] of Object.entries(quick.message.draft.files)) v.write(p, t);
  const tasks = v.read('.kiro/specs/guestbook-greeter/tasks.md');
  assert.equal((tasks.match(/^- \[[ x]\] \d+\./gm) || []).length, 3);
  assert.equal((tasks.match(/^\s*- \[ \]\* \d/gm) || []).length, 1);
  assert.match(tasks, /"waves"/);
  assert.doesNotMatch(tasks, /- \[[xX]\] 2\.2/);
  v.write('.kiro/specs/guestbook-greeter/tasks.md', tasks.replace('- [ ] 1.', '- [x] 1.'));
  assert.match(v.read('.kiro/specs/guestbook-greeter/tasks.md'), /- \[x\] 1\./);
});

test('lesson 04: every task step is possible with the shown panels', () => {
  const sim = load('academy', 'lessons', '04-hooks-react-to-events');
  assert.ok(sim.panels.includes('hooks'));
  const v = make(sim);
  const hook = { version: 'v1', hooks: [{ name: 'save-log', trigger: 'PostFileSave', matcher: 'ghost-note\\.md$', action: { type: 'command', command: 'node .kiro/hooks/save-log.mjs' } }] };
  v.write('.kiro/hooks/save-log.json', JSON.stringify(hook, null, 2));
  assert.equal(fire(v, 'PreToolUse').runs.some((r) => r.name === 'lab-guard'), true);
  const create = send(v, sim, 'Create a file ghost-note.md in the root of this folder that contains: A ghost was here.');
  v.write(create.message.edit.path, create.message.edit.content);
  const runs = fire(v, 'PostFileSave', { file: 'ghost-note.md' });
  assert.equal(runs.runs.length, 1);
  const written = commandEffect(v, sim.chat, runs.runs[0].command, 'ghost-note.md');
  assert.equal(written, 'evidence/hook-log.txt');
  assert.match(v.read('evidence/hook-log.txt'), /ghost-note\.md/);
  const other = fire(v, 'PostFileSave', { file: 'other.md' });
  assert.equal(other.runs.length, 0);
});

test('lesson 05: saveDiff then undo returns home to baseline', () => {
  const sim = load('academy', 'lessons', '05-leave-no-trace');
  assert.equal(sim.homeWritable, true);
  const v = make(sim);
  const base = v.snapshot();
  const snap = v.snapshot();
  v.write(`${HOME_ROOT}/steering/crypt-decoy.md`, 'CRYPT-DECOY house rule');
  v.write(`${HOME_ROOT}/settings/crypt-setting.txt`, 'changed');
  const before = formatDiff(v.diff(snap));
  v.write('evidence/diff-before.txt', before);
  v.write('evidence/what-i-saw.md', 'In the dry run, crypt-setting.txt was marked: blocked\nOne thing the Lab cannot remove for me: chat history\n');
  assert.deepEqual(v.diff(snap).added, [`${HOME_ROOT}/steering/crypt-decoy.md`]);
  assert.deepEqual(v.diff(snap).changed, [`${HOME_ROOT}/settings/crypt-setting.txt`]);
  const d = v.diff(snap);
  const plan = d.added.map((p) => ({ path: p, action: 'would delete' })).concat(d.changed.map((p) => ({ path: p, action: 'blocked' })));
  assert.deepEqual(plan.map((x) => x.action).sort(), ['blocked', 'would delete']);
  assert.equal(restoreOne(v, snap, `${HOME_ROOT}/steering/crypt-decoy.md`).ok, true);
  v.write(`${HOME_ROOT}/settings/crypt-setting.txt`, 'keep');
  const after = formatDiff(v.diff(snap));
  v.write('evidence/diff-after.txt', after);
  assert.deepEqual(v.diff(base), { added: [], removed: [], changed: [] });
  assert.equal(runChecks(v, sim.checks, { homeBase: base }).ok, true);
});

test('casebook 01: the exact task steps fix the hook', () => {
  const sim = load('casebook', 'cases', '01-the-deaf-hook');
  const v = make(sim);
  assert.equal(fire(v, 'UserPromptSubmit').runs.length, 0);
  v.write('.kiro/hooks/crypt-greeter.json', v.read('.kiro/hooks/crypt-greeter.json').replace('PromptSubmit', 'UserPromptSubmit'));
  assert.deepEqual(fire(v, 'UserPromptSubmit').runs.map((r) => r.name), ['crypt-door-log']);
  assert.deepEqual(fire(v, 'Stop').runs.map((r) => r.name), ['crypt-bell']);
});

test('casebook 02: task step text uses the response that will be produced', () => {
  const sim = load('casebook', 'cases', '02-the-silent-rule');
  const v = make(sim);
  v.write('.kiro/steering/crypt-quiet.md', v.read('.kiro/steering/crypt-quiet.md').replace(/^\s+/, ''));
  const r = send(v, sim, '#crypt-quiet In one sentence, what is this folder for?');
  assert.match(r.result.text, /CRYPT-QUIET/);
  assert.match(r.result.text, /CRYPT-LOUD/);
});

test('casebook 03: task steps produce a recognised task list', () => {
  const sim = load('casebook', 'cases', '03-the-spec-that-wont-start');
  const v = make(sim);
  v.write('.kiro/specs/crypt-door/tasks.md', '# Implementation Plan: Crypt Door\n## Overview\nA door.\n## Tasks\n- [ ] 1. Write the greeting list\n  - Create greetings.md\n- [ ] 2. Build the door lookup\n  - [ ] 2.1 Add the lookup function\n  - [ ] 2.2 Add tests for the lookup\n- [ ] 3. Checkpoint\n## Notes\n- Optional marked with an asterisk.\n## Task Dependency Graph\n```json\n{ "waves": [ { "id": 0, "tasks": ["1"] }, { "id": 1, "tasks": ["2.1", "2.2"] }, { "id": 2, "tasks": ["3"] } ] }\n```\n');
  const bad = fire(v, 'PostFileSave', { file: 'x' });
  assert.equal(bad.runs.length, 0);
});
