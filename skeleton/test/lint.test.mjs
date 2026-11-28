import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { lintUnit, findProvenance, BANNED, sections } from '../src/lint.mjs';
import { readJson, walk } from '../src/fsguard.mjs';
import { scratch, rnd, seeded, PACK_SRC, SKELETON_SRC, KB_SRC, UNIT } from './helpers.mjs';

// One scratch pack is shared; each call restores the two lesson files it may have changed.
let shared;
function lintWith(mutateMd, mutateJson) {
  shared ??= scratch();
  const dir = path.join(shared.pack, 'lessons', UNIT);
  const files = ['lesson.md', 'lesson.json'].map((f) => [path.join(dir, f), fs.readFileSync(path.join(dir, f), 'utf8')]);
  try {
    if (mutateMd) fs.writeFileSync(files[0][0], mutateMd(files[0][1]));
    if (mutateJson) { const j = JSON.parse(files[1][1]); mutateJson(j); fs.writeFileSync(files[1][0], JSON.stringify(j)); }
    return lintUnit({ unitDir: dir, pack: readJson(path.join(shared.pack, 'pack.json')), packDir: shared.pack });
  } finally {
    for (const [f, text] of files) fs.writeFileSync(f, text);
  }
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

test('Property 8: provenance lint passes neutral text and fails any banned phrase at any position in any case (300 seeded cases; validates 8.3)', () => {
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

test('no learner-visible or tool output file contains provenance text (academy pack and skeleton, excluding tests)', () => {
  const files = [...walk(PACK_SRC), ...walk(path.join(SKELETON_SRC, 'src')), ...walk(path.join(SKELETON_SRC, 'template')), ...walk(path.join(SKELETON_SRC, 'hooks'))].filter((f) => !f.includes(`${path.sep}.lab${path.sep}`) && !f.includes('node_modules'));
  assert.ok(files.length > 15, String(files.length));
  for (const f of files) {
    if (path.basename(f) === 'lint.mjs') continue; // holds the banned-phrase list in split form
    assert.deepEqual(findProvenance(fs.readFileSync(f, 'utf8')), [], f);
  }
});

test('sections() ignores ## inside fenced blocks', () => {
  assert.deepEqual(sections('## A\n```\n## not\n```\n## B\n').map((x) => x.title), ['A', 'B']);
});

test('Property 6: lint accepts a unit if and only if the sections are exactly the required list in order (80 seeded permutations and deletions; validates 1.1, 1.2, 1.3)', () => {
  const required = readJson(path.join(PACK_SRC, 'pack.json')).unitTypes.lesson;
  const md = fs.readFileSync(path.join(PACK_SRC, 'lessons', UNIT, 'lesson.md'), 'utf8');
  const parts = sections(md);
  const header = md.slice(0, md.indexOf('## ' + parts[0].title));
  const bodyOf = (t) => parts.find((x) => x.title === t).body;
  seeded(53, 80, (r) => {
    let titles = required.slice();
    for (let i = titles.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); if (r() < 0.5) [titles[i], titles[j]] = [titles[j], titles[i]]; }
    if (r() < 0.4) titles.splice(Math.floor(r() * titles.length), 1);
    const text = header + titles.map((t) => '## ' + t + '\n' + bodyOf(t)).join('');
    const exact = JSON.stringify(titles) === JSON.stringify(required);
    const res = lintWith(() => text);
    assert.equal(!res.errors.some((e) => /sections must be exactly/.test(e)), exact, titles.join(' | '));
  });
});


// ---- task 7.4: finished lint rules ----
import { lintAll } from '../src/cli.mjs';
import { packObj } from './helpers.mjs';

test('lint: G-sandbox exercise requires requiresSandbox; with it the unit is accepted', () => {
  const bad = lintWith(null, (j) => { j.exercises.push({ id: 'ex9', title: 'x', scope: 'G-sandbox' }); });
  assert.ok(bad.errors.some((e) => /G-sandbox but the unit does not set requiresSandbox/.test(e)), JSON.stringify(bad.errors));
  const ok = lintWith(null, (j) => { j.exercises.push({ id: 'ex9', title: 'x', scope: 'G-sandbox' }); j.requiresSandbox = true; });
  assert.deepEqual(ok.errors, []);
});

test('lint: a manual ledger entry gives a notice; a verifiedBy that is neither a check nor manual is an error', () => {
  const r = lintWith();
  assert.ok(r.notices.some((n) => /gw-chat.*manual/.test(n)));
  const bad = lintWith(null, (j) => { j.ledger[0].verifiedBy = 'nope'; });
  assert.ok(bad.errors.some((e) => /verifiedBy must be a check id or "manual"/.test(e)));
});

test('lint: a built unit with missing parts reports each missing part; planned units need no folder', () => {
  const s = scratch();
  const p = packObj(s.pack);
  assert.deepEqual(lintAll(p).map((x) => x.id), [UNIT]); // five planned units have no folder and are skipped
  fs.rmSync(path.join(s.pack, 'lessons', UNIT, 'solution'), { recursive: true });
  fs.rmSync(path.join(s.pack, 'lessons', UNIT, 'starter'), { recursive: true });
  const [r] = lintAll(p);
  assert.deepEqual(r.errors, ['missing starter', 'missing solution']);
  fs.rmSync(path.join(s.pack, 'lessons', UNIT), { recursive: true });
  assert.deepEqual(lintAll(p)[0].errors.sort(), ['missing lesson.json', 'missing lesson.md', 'missing solution', 'missing starter']);
});