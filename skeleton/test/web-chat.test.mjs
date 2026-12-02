// Scripted chat: which steering files apply, marker order, broken front matter, determinism, and the manual-marker property.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vfs } from '../web/vfs.mjs';
import { reply, references, saveTarget, commandEffect } from '../web/chat.mjs';
import { seeded } from './helpers.mjs';

const ALWAYS = '---\ninclusion: always\n---\n# R\nthe last line is CRYPT-ALWAYS\n';
const MANUAL = '---\ninclusion: manual\n---\n# R\nadd CRYPT-MANUAL\n';
const SPEC = { markers: 'CRYPT-[A-Z]+', fallback: 'fallback', rules: [{ match: 'quote', noMarkers: true, say: 'rules say: {{markers}}' }, { match: 'one sentence', say: 'A guestbook.' }], saveTo: [{ path: 'm.txt', whenReferenced: true }, { path: 'a.txt' }] };
const files = (o) => new Vfs({ files: Object.fromEntries(Object.entries(o).map(([k, t]) => [`.kiro/steering/${k}.md`, t])) });
const Q = 'In one sentence, what is this folder for?';

test('references finds #name anywhere and /name only first', () => {
  assert.deepEqual(references('#a and #b-c.d'), ['a', 'b-c.d']);
  assert.deepEqual(references('/crypt-manual hello'), ['crypt-manual']);
  assert.deepEqual(references('hello /not-first'), []);
  assert.deepEqual(references('issue#5'), []);
});
test('an always file adds its marker; a manual file only with #name or /name; manual marker comes first', () => {
  const f = files({ 'crypt-always': ALWAYS, 'crypt-manual': MANUAL });
  assert.equal(reply(f, Q, SPEC).text, 'A guestbook.\nCRYPT-ALWAYS');
  assert.equal(reply(f, `#crypt-manual ${Q}`, SPEC).text, 'A guestbook.\nCRYPT-MANUAL\nCRYPT-ALWAYS');
  assert.equal(reply(f, `/crypt-manual ${Q}`, SPEC).text, 'A guestbook.\nCRYPT-MANUAL\nCRYPT-ALWAYS');
  assert.match(reply(f, Q, SPEC).notes.join('|'), /Not included: crypt-manual\.md/);
});
test('no front matter counts as always; a blank line before the front matter means not applied, with an honest note', () => {
  assert.match(reply(files({ x: 'plain CRYPT-ALWAYS' }), Q, SPEC).text, /CRYPT-ALWAYS$/);
  const r = reply(files({ x: `\n${ALWAYS}` }), Q, SPEC);
  assert.ok(!r.text.includes('CRYPT-'));
  assert.match(r.notes.join('|'), /not been tested/);
  assert.match(reply(files({ x: '---\ninclusion: auto\n---\nCRYPT-X' }), Q, SPEC).notes.join('|'), /not simulated/);
});
test('rules: quote question lists markers without appending them; unknown prompt uses the fallback; unknown #name is noted', () => {
  const f = files({ 'crypt-always': ALWAYS });
  assert.equal(reply(f, 'Quote it', SPEC).text, 'rules say: CRYPT-ALWAYS');
  assert.equal(reply(files({}), 'Quote it', SPEC).text, 'rules say: nothing: no included file asks for a marker');
  assert.match(reply(f, '#ghost hello', SPEC).notes.join('|'), /No steering file named ghost\.md/);
  assert.match(reply(f, 'hello', SPEC).text, /^fallback/);
});
test('saveTarget picks the first entry that fits', () => {
  const f = files({ 'crypt-manual': MANUAL });
  assert.equal(saveTarget(SPEC, reply(f, `#crypt-manual ${Q}`, SPEC)), 'm.txt');
  assert.equal(saveTarget(SPEC, reply(f, Q, SPEC)), 'a.txt');
  assert.equal(saveTarget({}, reply(f, Q, SPEC)), null);
});
test('property: deterministic, and a manual marker never appears without a reference', () => {
  const bodies = [ALWAYS, MANUAL, `\n${ALWAYS}`, 'plain CRYPT-ALWAYS', '---\ninclusion: fileMatch\n---\nCRYPT-OTHER'];
  seeded(41, 300, (r) => {
    const set = {};
    for (let i = 0; i < Math.floor(r() * 5); i++) set[`n${i}`] = bodies[Math.floor(r() * bodies.length)];
    const f = files(set);
    const manual = Object.keys(set).filter((k) => set[k] === MANUAL);
    const prompt = r() > 0.5 ? Q : `#${manual[0] || 'n0'} ${Q}`;
    const a = reply(f, prompt, SPEC), b = reply(f, prompt, SPEC);
    assert.deepEqual(a, b);
    if (!references(prompt).some((n) => manual.includes(n))) assert.ok(!a.text.includes('CRYPT-MANUAL'), prompt);
    assert.ok(!a.text.includes('CRYPT-OTHER'), 'modes that are not simulated never add markers');
  });
});
test('rules can carry an edit, a command run or a draft; a missing file turns an edit into plain text', () => {
  const spec = { fallback: 'f', rules: [
    { match: 'create', say: 'ok', edit: { path: 'hello.txt', content: 'ghost\n' } },
    { match: 'change', say: 'done', edit: { path: 'hello.txt', content: 'spirit\n', needsExisting: true, missing: 'No hello.txt yet.' } },
    { match: 'run', say: 'asking', run: { command: 'node -v', output: 'v22' } },
    { match: 'spec', say: 'draft', draft: { label: 'Make files', files: { 'a.md': 'x' } } }] };
  const v = new Vfs({});
  assert.deepEqual(reply(v, 'create it', spec).edit, { path: 'hello.txt', content: 'ghost\n' });
  assert.equal(reply(v, 'change it', spec).edit, null);
  assert.match(reply(v, 'change it', spec).text, /No hello\.txt yet/);
  v.write('hello.txt', 'ghost\n');
  assert.equal(reply(v, 'change it', spec).edit.content, 'spirit\n');
  assert.deepEqual(reply(v, 'run it', spec).run, { command: 'node -v', output: 'v22' });
  assert.equal(reply(v, 'a spec', spec).draft.label, 'Make files');
  assert.deepEqual(reply(v, 'hello', spec).notes, []);
});
test('commandEffect appends the prepared text for one exact command and nothing else', () => {
  const spec = { commandEffects: { 'echo x': { append: { path: 'log.txt', text: 'saved: {{file}}\n' } } } };
  const v = new Vfs({});
  assert.equal(commandEffect(v, spec, 'rm -rf /', 'f'), null);
  assert.equal(commandEffect(v, spec, 'echo x', 'a.md'), 'log.txt');
  commandEffect(v, spec, 'echo x', 'b.md');
  assert.equal(v.read('log.txt'), 'saved: a.md\nsaved: b.md\n');
});