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
test('the four original steering files have no committed change since the base commit', { skip: spawnSync('git', ['-C', REPO, 'cat-file', '-e', '66d1812']).status !== 0 }, () => {
  const names = ['kiro-writeup-playbook', 'kiroween-2026-hackathon', 'skeleton-crew-strategy', 'submission-checklist'].map((n) => `.kiro/steering/${n}.md`);
  const r = spawnSync('git', ['-C', REPO, 'diff', '--name-only', '66d1812', 'HEAD', '--', ...names], { encoding: 'utf8' });
  assert.equal(r.stdout.trim(), '');
});