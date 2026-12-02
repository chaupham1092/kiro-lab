import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseFrontMatter } from '../src/frontmatter.mjs';
import { readJson } from '../src/fsguard.mjs';
import { REPO } from './helpers.mjs';
const K = path.join(REPO, '.kiro');
const ls = (d, ext) => fs.readdirSync(path.join(K, d)).filter((f) => f.endsWith(ext));
const TRIGGERS = 'SessionStart SessionEnd Stop SubagentStop PreToolUse PermissionRequest PostToolUse PreTaskExec PostTaskExec PreCompact PostCompact UserPromptSubmit PostFileCreate PostFileSave PostFileDelete Manual'.split(' ');
test('every .kiro/hooks/*.json is v1 with a documented trigger', () => {
  const files = ls('hooks', '.json');
  assert.ok(files.length >= 2);
  for (const f of files) {
    const j = readJson(path.join(K, 'hooks', f));
    assert.equal(j.version, 'v1', f);
    for (const h of j.hooks) assert.ok(TRIGGERS.includes(h.trigger), `${f}: ${h.trigger}`);
  }
});
test('every .kiro/agents/*.md starts with front matter at byte 0 and has name, description, tools, welcomeMessage', () => {
  const files = ls('agents', '.md');
  assert.deepEqual(files.sort(), ['lesson-author.md', 'lesson-reviewer.md']);
  for (const f of files) {
    const fm = parseFrontMatter(fs.readFileSync(path.join(K, 'agents', f), 'utf8'));
    assert.equal(fm.startsAtByteZero, true, f);
    assert.equal(fm.data.name, f.replace(/\.md$/, ''));
    assert.ok(fm.data.description.startsWith('Use when'), f);
    assert.ok(Array.isArray(fm.data.tools) && fm.data.welcomeMessage, f);
    assert.ok(fm.body.trim().length > 50, f);
  }
});
test('lesson-reviewer is read-only; lesson-author denies the Kiro home and allows writes only under apps/', () => {
  const rev = parseFrontMatter(fs.readFileSync(path.join(K, 'agents', 'lesson-reviewer.md'), 'utf8'));
  assert.deepEqual(rev.data.tools, ['read']);
  const auth = fs.readFileSync(path.join(K, 'agents', 'lesson-author.md'), 'utf8');
  assert.match(auth, /effect: deny/);
  assert.match(auth, /~\/\.kiro\/\*\*/);
  assert.match(auth, /match: \["apps\/\*\*"\]\n\s+effect: allow/);
});
test('steering files start with front matter at byte 0; the three short ones are always-on and under 40 lines', () => {
  for (const f of ls('steering', '.md')) {
    const text = fs.readFileSync(path.join(K, 'steering', f), 'utf8');
    assert.equal(parseFrontMatter(text).startsAtByteZero, true, f);
    assert.ok(!text.includes('\r'), `${f} uses LF`);
  }
  for (const f of ['tech.md', 'structure.md', 'persistence.md']) {
    const text = fs.readFileSync(path.join(K, 'steering', f), 'utf8');
    assert.equal(parseFrontMatter(text).data.inclusion, 'always', f);
    assert.ok(text.split('\n').length < 40, f);
  }
  const la = parseFrontMatter(fs.readFileSync(path.join(K, 'steering', 'lesson-authoring.md'), 'utf8'));
  assert.equal(la.data.inclusion, 'fileMatch');
  assert.deepEqual(la.data.fileMatchPattern, ['apps/**/lessons/**', 'apps/**/cases/**']);
});
test('saved prompts exist and use $ARGUMENTS', () => {
  for (const f of ['new-unit.md', 'review-unit.md']) assert.match(fs.readFileSync(path.join(K, 'prompts', f), 'utf8'), /\$ARGUMENTS/);
});
test('.kiro is not ignored by .gitignore', () => {
  const lines = fs.readFileSync(path.join(REPO, '.gitignore'), 'utf8').split(/\r?\n/).map((l) => l.trim());
  assert.ok(!lines.some((l) => /^\/?\.kiro(\/|\*)?/.test(l)));
});
test('the Your turn section of every built unit says how to open the formatted view (requirement 2.7)', () => {
  assert.ok(!fs.existsSync(path.join(REPO, 'skeleton/template/workspace-base/.vscode')));
  const packs = [...fs.readdirSync(path.join(REPO, 'apps')).map((a) => path.join(REPO, 'apps', a)), path.join(REPO, 'skeleton/template/pack')];
  let seen = 0;
  for (const dir of packs) {
    const pack = readJson(path.join(dir, 'pack.json'));
    for (const u of pack.units.filter((x) => x.status === 'built')) {
      const unitDir = path.join(dir, pack.unitsDir || 'lessons', u.id);
      if (fs.existsSync(path.join(unitDir, 'sim.json'))) continue; // web lessons have no local preview step
      const md = fs.readFileSync(path.join(unitDir, 'lesson.md'), 'utf8');
      const turn = md.split(/^## /m).find((s) => s.startsWith('Your turn')) || '';
      assert.ok(turn.includes('Open Preview') && turn.includes('Ctrl+Shift+V'), dir + ' ' + u.id);
      seen++;
    }
  }
  assert.ok(seen >= 1);
  let webSeen = 0;
  for (const dir of packs) {
    const pack = readJson(path.join(dir, 'pack.json'));
    for (const u of pack.units.filter((x) => x.status === 'built')) {
      const unitDir = path.join(dir, pack.unitsDir || 'lessons', u.id);
      if (!fs.existsSync(path.join(unitDir, 'sim.json'))) continue;
      const md = fs.readFileSync(path.join(unitDir, 'lesson.md'), 'utf8');
      assert.match(md, /\{\{practice\}\}/, dir + ' ' + u.id + ' must place the practice window');
      assert.match(md, /\{\{checks\}\}/, dir + ' ' + u.id + ' must place the checklist');
      webSeen++;
    }
  }
  assert.equal(webSeen, 9);
});
