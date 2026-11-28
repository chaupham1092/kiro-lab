import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseFrontMatter } from '../src/frontmatter.mjs';
import { readJson } from '../src/fsguard.mjs';
import { mk, PACK_SRC, SKELETON_SRC, UNIT } from './helpers.mjs';

const GUARD = path.join(SKELETON_SRC, 'hooks', 'guard-global-kiro.mjs');
const TEMPLATE = path.join(SKELETON_SRC, 'template', 'workspace-base');

test('lab-guard.json follows the verified hook schema (version v1, trigger in documented list, command action)', () => {
  const j = readJson(path.join(TEMPLATE, '.kiro/hooks/lab-guard.json'));
  const triggers = 'SessionStart SessionEnd Stop SubagentStop PreToolUse PermissionRequest PostToolUse PreTaskExec PostTaskExec PreCompact PostCompact UserPromptSubmit PostFileCreate PostFileSave PostFileDelete Manual'.split(' ');
  assert.equal(j.version, 'v1');
  assert.ok(Array.isArray(j.hooks) && j.hooks.length >= 1);
  const allowed = new Set(['name', 'description', 'trigger', 'matcher', 'action', 'timeout', 'enabled', 'confirm']);
  for (const h of j.hooks) {
    assert.ok(typeof h.name === 'string' && h.name.length > 0);
    assert.ok(triggers.includes(h.trigger), h.trigger);
    assert.ok(['command', 'agent'].includes(h.action.type));
    assert.ok(typeof h.action.command === 'string' && h.action.command.length > 0);
    assert.ok(Number.isInteger(h.timeout) && h.timeout >= 0);
    for (const k of Object.keys(h)) assert.ok(allowed.has(k), `unknown field ${k}`);
    new RegExp(h.matcher);
  }
});

test('tutor agent: Markdown with front matter at byte 0, read-only tools, documented fields only', () => {
  const t = fs.readFileSync(path.join(TEMPLATE, '.kiro/agents/tutor.md'), 'utf8');
  const fm = parseFrontMatter(t);
  assert.equal(fm.startsAtByteZero, true);
  assert.equal(fm.data.name, 'tutor');
  assert.deepEqual(fm.data.tools, ['read']);
  assert.ok(fm.data.description.startsWith('Use when'));
  assert.ok(fm.body.trim().length > 50);
  for (const k of Object.keys(fm.data)) assert.ok(['name', 'description', 'tools', 'welcomeMessage'].includes(k), k);
  assert.ok(!/resources/.test(t), 'no resources path (base folder is not settled)');
});

test('steering files shipped in solution/ pass the lesson front-matter rules and use LF only', () => {
  for (const [f, inc] of [['crypt-always.md', 'always'], ['crypt-manual.md', 'manual']]) {
    const text = fs.readFileSync(path.join(PACK_SRC, 'lessons', UNIT, 'solution/.kiro/steering', f), 'utf8');
    const fm = parseFrontMatter(text);
    assert.equal(fm.startsAtByteZero, true); assert.equal(fm.data.inclusion, inc);
    assert.ok(!text.includes('\r'));
  }
});

test('guard-global-kiro.mjs: blocks a tool input naming the real Kiro home, allows others and bad input', () => {
  const fakeHome = mk('kiro-lab-guardhome-');
  const script = GUARD;
  const run = (input, extraEnv = {}) => spawnSync(process.execPath, [script], {
    input, encoding: 'utf8', env: { ...process.env, USERPROFILE: fakeHome, HOME: fakeHome, KIRO_HOME: '', ...extraEnv },
  });
  const ev = (tool_input) => JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'fs_write', tool_input });
  const home = fakeHome.replace(/\\/g, '/');
  assert.equal(run(ev({ path: `${home}/.kiro/steering/x.md` })).status, 2);
  assert.equal(run(ev({ path: `${fakeHome}\\.kiro\\steering\\x.md` })).status, 2);
  assert.equal(run(ev({ command: 'type x > ~/.kiro/steering/x.md' })).status, 2);
  assert.match(run(ev({ path: '~/.kiro/a' })).stderr, /Blocked by the lab guard/);
  assert.equal(run(ev({ path: '%USERPROFILE%\\.kiro\\steering\\x.md' })).status, 2);
  assert.equal(run(ev({ command: 'echo x > $HOME/.kiro/steering/x.md' })).status, 2);
  assert.equal(run(ev({ path: '.kiro/steering/crypt-always.md' })).status, 0);
  assert.equal(run(ev({ path: 'evidence/always-reply.txt' })).status, 0);
  assert.equal(run('not json').status, 0);
  assert.equal(run('').status, 0);
  assert.equal(run(ev({ path: `${home}/.kiro/x` }), { KIRO_HOME: path.join(fakeHome, 'proj', '.lab', 'sandbox', 'kiro-home') }).status, 0);
});

test('lab start copies the one guard source into the workspace unchanged', async () => {
  const { scratch, packObj } = await import('./helpers.mjs');
  const { startUnit } = await import('../src/cli.mjs');
  const s = scratch();
  const p = packObj(s.pack);
  startUnit(p, UNIT);
  assert.equal(fs.readFileSync(path.join(p.labDir, 'workspace', '.kiro', 'hooks', 'lab-guard.mjs'), 'utf8'), fs.readFileSync(GUARD, 'utf8'));
  assert.ok(!fs.existsSync(path.join(TEMPLATE, '.kiro', 'hooks', 'lab-guard.mjs')), 'no template duplicate');
});
