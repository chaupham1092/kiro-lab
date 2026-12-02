// sim.json validation, plus a play-through of every shipped sim.json: starter fails, a finished state passes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateSimPack } from '../web/pack.mjs';
import { Vfs } from '../web/vfs.mjs';
import { runChecks } from '../web/checks.mjs';
import { reply, saveTarget } from '../web/chat.mjs';
import { REPO } from './helpers.mjs';

const unit = (app, dir, id) => path.join(REPO, 'apps', app, dir, id);
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const GOOD = () => ({ format: 1, panels: ['explorer'], files: { 'a.md': 'x' }, open: ['a.md'], tasks: [{ id: 't', text: 'do' }], checks: [{ id: 'c', type: 'file-exists', path: 'a.md', say: 's', hint: 'h' }] });

test('a minimal sim.json is valid', () => assert.deepEqual(validateSimPack(GOOD()), []));
test('problems are named in plain words', () => {
  const bad = (mut, re) => { const s = GOOD(); mut(s); assert.match(validateSimPack(s).join('; '), re); };
  bad((s) => { s.format = 2; }, /format must be 1/);
  bad((s) => { s.panels = ['nope']; }, /panels/);
  bad((s) => { s.files['../x'] = 'y'; }, /outside the project/);
  bad((s) => { s.open = ['zzz']; }, /open must list files/);
  bad((s) => { s.checks[0].type = 'telepathy'; }, /telepathy/);
  bad((s) => { delete s.checks[0].hint; }, /hint missing/);
  bad((s) => { s.checks.push({ ...s.checks[0] }); }, /duplicate/);
  bad((s) => { s.checks[0] = { id: 'c', type: 'file-matches', path: 'a', pattern: '(', say: 's', hint: 'h' }; }, /regular expression/);
  bad((s) => { s.chat = { markers: '[', fallback: 'f', rules: [] }; }, /chat.markers/);
  bad((s) => { s.chat = { fallback: 'f', rules: [{ match: '(', say: 's' }] }; }, /rules\[0\]\.match/);
  assert.deepEqual(validateSimPack(null), ['sim.json must be an object']);
});
test('every shipped sim.json is valid', () => {
  for (const [app, dir] of [['academy', 'lessons'], ['casebook', 'cases']]) {
    const pack = read(path.join(REPO, 'apps', app, 'pack.json'));
    for (const u of pack.units.filter((x) => x.status === 'built')) {
      const f = path.join(unit(app, dir, u.id), 'sim.json');
      if (fs.existsSync(f)) assert.deepEqual(validateSimPack(read(f)), [], f);
    }
  }
});
test('lesson 02 play-through: the starter fails, the wrong attempt gets a hint, the finished lesson passes', () => {
  const dir = unit('academy', 'lessons', '02-steering-house-rules');
  const sim = read(path.join(dir, 'sim.json'));
  const vfs = new Vfs({ files: sim.files, home: sim.home });
  const ctx = { homeBase: vfs.snapshot() };
  const first = () => runChecks(vfs, sim.checks, ctx);
  assert.equal(first().ok, false);
  // wrong attempt: a blank line before the front matter
  const sol = (f) => fs.readFileSync(path.join(dir, 'solution', f), 'utf8');
  vfs.write('.kiro/steering/crypt-always.md', `\n${sol('.kiro/steering/crypt-always.md')}`);
  const wrong = first();
  assert.equal(wrong.rows.find((r) => r.id === 's2').pass, false);
  assert.match(wrong.rows.find((r) => r.id === 's2').hint, /first thing in the file/);
  assert.ok(!reply(vfs, 'In one sentence, what is this folder for?', sim.chat).text.includes('CRYPT-ALWAYS'));
  // right attempt, then both prompts, saving each reply
  vfs.write('.kiro/steering/crypt-always.md', sol('.kiro/steering/crypt-always.md'));
  vfs.write('.kiro/steering/crypt-manual.md', sol('.kiro/steering/crypt-manual.md'));
  for (const q of ['In one sentence, what is this folder for?', '#crypt-manual In one sentence, what is this folder for?']) {
    const r = reply(vfs, q, sim.chat);
    vfs.write(saveTarget(sim.chat, r), `${r.text}\n`);
  }
  const done = first();
  assert.equal(done.ok, true, JSON.stringify(done.rows.filter((r) => !r.pass)));
  assert.ok(done.rows.every((r) => r.pass), 'advice checks pass too');
  assert.match(vfs.read('evidence/manual-reply.txt'), /CRYPT-MANUAL\nCRYPT-ALWAYS/);
});
