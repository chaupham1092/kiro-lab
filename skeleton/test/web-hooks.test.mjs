// Simulated hooks: which hooks would run for an event, matchers, unknown triggers, the enable toggle, and purity.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vfs } from '../web/vfs.mjs';
import { hookFiles, fire, setEnabled, TRIGGERS } from '../web/hooks.mjs';
import { seeded } from './helpers.mjs';
const doc = (hooks) => JSON.stringify({ version: 'v1', hooks }, null, 2);
const hook = (o) => ({ name: 'h', trigger: 'PostFileSave', action: { type: 'command', command: 'echo x' }, ...o });
const vfs = (hooks) => new Vfs({ files: { '.kiro/hooks/a.json': doc(hooks) } });
test('the trigger list has the 16 names from the IDE code', () => {
  assert.equal(TRIGGERS.length, 16);
  assert.ok(TRIGGERS.includes('UserPromptSubmit') && TRIGGERS.includes('PostFileSave') && !TRIGGERS.includes('PromptSubmit'));
});
test('a hook runs for its own event only; disabled hooks do not run', () => {
  const v = vfs([hook({ name: 'a', trigger: 'UserPromptSubmit' }), hook({ name: 'b', enabled: false, trigger: 'UserPromptSubmit' }), hook({ name: 'c', trigger: 'Stop' })]);
  assert.deepEqual(fire(v, 'UserPromptSubmit').runs.map((r) => r.name), ['a']);
  assert.deepEqual(fire(v, 'Stop').runs.map((r) => r.name), ['c']);
  assert.deepEqual(fire(v, 'PostFileSave').runs, []);
});
test('an unknown trigger never runs and is explained, not claimed as watched', () => {
  const r = fire(vfs([hook({ name: 'deaf', trigger: 'PromptSubmit' })]), 'UserPromptSubmit');
  assert.deepEqual(r.runs, []);
  assert.match(r.notes.join('|'), /not one of the 16 names/);
  assert.match(r.notes.join('|'), /not watched in a running window/);
});
test('file matcher is a regular expression on the path; a bad one is reported', () => {
  const v = vfs([hook({ matcher: 'ghost-note\\.md$' })]);
  assert.equal(fire(v, 'PostFileSave', { file: 'ghost-note.md' }).runs.length, 1);
  assert.equal(fire(v, 'PostFileSave', { file: 'other.md' }).runs.length, 0);
  assert.match(fire(v, 'PostFileSave', { file: 'other.md' }).notes.join('|'), /does not match other\.md/);
  assert.match(fire(vfs([hook({ matcher: '(' })]), 'PostFileSave', { file: 'x' }).notes.join('|'), /not a valid regular expression/);
});
test('invalid JSON and a missing hooks list are reported without throwing', () => {
  const v = new Vfs({ files: { '.kiro/hooks/a.json': '{', '.kiro/hooks/b.json': '{}' } });
  assert.deepEqual(hookFiles(v).map((f) => !!f.error), [true, true]);
  assert.match(fire(v, 'Stop').notes.join('|'), /not valid JSON/);
});
test('setEnabled rewrites the file and keeps the other fields', () => {
  const v = vfs([hook({ name: 'a' })]);
  setEnabled(v, '.kiro/hooks/a.json', 0, false);
  assert.equal(JSON.parse(v.read('.kiro/hooks/a.json')).hooks[0].enabled, false);
  assert.equal(hookFiles(v)[0].hooks[0].enabled, false);
  assert.throws(() => setEnabled(v, '.kiro/hooks/a.json', 5, true), /no such hook/);
});
test('property: fire is pure and only fires known, enabled hooks whose trigger equals the event', () => {
  const names = [...TRIGGERS, 'PromptSubmit', 'FileSave', ''];
  seeded(73, 300, (r) => {
    const hooks = Array.from({ length: 1 + Math.floor(r() * 4) }, (_, i) => hook({ name: `n${i}`, trigger: names[Math.floor(r() * names.length)], enabled: r() > 0.3 }));
    const v = vfs(hooks);
    const ev = TRIGGERS[Math.floor(r() * TRIGGERS.length)];
    const a = fire(v, ev, { file: 'f' }), b = fire(v, ev, { file: 'f' });
    assert.deepEqual(a, b);
    for (const run of a.runs) { const h = hooks.find((x) => x.name === run.name); assert.equal(h.trigger, ev); assert.notEqual(h.enabled, false); assert.ok(TRIGGERS.includes(h.trigger)); }
    assert.equal(JSON.stringify(v.toJSON()), JSON.stringify(vfs(hooks).toJSON()));
  });
});
