import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseFrontMatter } from '../src/frontmatter.mjs';
import { readJson } from '../src/fsguard.mjs';
import { mk, scratch, REPO, PACK_SRC, SKELETON_SRC, UNIT } from './helpers.mjs';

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

// ---- project hooks (.kiro/hooks) ----
const LINT_HOOK = path.join(SKELETON_SRC, 'hooks', 'lint-unit.mjs');
const hashTree = (dir) => {
  const out = [];
  const walk = (d) => { for (const n of fs.readdirSync(d).sort()) { const f = path.join(d, n); if (fs.statSync(f).isDirectory()) walk(f); else out.push(`${path.relative(dir, f)}:${fs.readFileSync(f).toString('base64')}`); } };
  walk(dir);
  return out.join('\n');
};
test('lint-unit.mjs: exits 0 on empty, invalid and odd stdin, writes nothing, finishes under 2 s', () => {
  const s = scratch();
  const script = path.join(s.skeleton, 'hooks', 'lint-unit.mjs');
  const before = hashTree(s.root);
  for (const input of ['', 'not json', '{}', JSON.stringify({ hook_event_name: 'PostFileSave', file_path: 'apps/academy/lessons/x/LESSON.md' }), '[1,2]']) {
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [script], { input, encoding: 'utf8', cwd: s.root });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(Date.now() - t0 < 2000, 'under 2 s');
    assert.match(r.stdout, /lint: no errors|ERROR|skipped/);
  }
  assert.equal(hashTree(s.root), before, 'tree unchanged');
});
test('lint-unit.mjs: reports an error but still exits 0 when a unit is broken', () => {
  const s = scratch();
  const lesson = path.join(s.pack, 'lessons', UNIT, 'LESSON.md');
  fs.writeFileSync(lesson, fs.readFileSync(lesson, 'utf8').replace('## Sources', '## Elsewhere'));
  const r = spawnSync(process.execPath, [path.join(s.skeleton, 'hooks', 'lint-unit.mjs')], { input: '', encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /ERROR/);
});
test('real repo: lint-unit.mjs leaves the repo tree untouched', () => {
  const before = hashTree(path.join(REPO, 'apps'));
  assert.equal(spawnSync(process.execPath, [LINT_HOOK], { input: '', encoding: 'utf8' }).status, 0);
  assert.equal(hashTree(path.join(REPO, 'apps')), before);
});
test('project hook files: v1 schema, command points at an existing script, both enabled', () => {
  const triggers = 'SessionStart SessionEnd Stop SubagentStop PreToolUse PermissionRequest PostToolUse PreTaskExec PostTaskExec PreCompact PostCompact UserPromptSubmit PostFileCreate PostFileSave PostFileDelete Manual'.split(' ');
  for (const [file, trigger] of [['lint-unit.json', 'PostFileSave'], ['guard-global-kiro.json', 'PreToolUse']]) {
    const j = readJson(path.join(REPO, '.kiro', 'hooks', file));
    assert.equal(j.version, 'v1');
    assert.equal(j.hooks.length, 1);
    const h = j.hooks[0];
    assert.equal(h.trigger, trigger); assert.ok(triggers.includes(h.trigger));
    assert.equal(h.action.type, 'command'); assert.equal(h.enabled, true);
    assert.ok(Number.isInteger(h.timeout) && h.timeout > 0);
    new RegExp(h.matcher);
    const script = /^node (\S+)$/.exec(h.action.command)?.[1];
    assert.ok(script && fs.existsSync(path.join(REPO, script)), h.action.command);
  }
});
test('guard hook: blocks only the real Kiro home (JSON-escaped Windows path and repo-relative .kiro pass)', () => {
  const fakeHome = mk('kiro-lab-guardhome-');
  const run = (input) => spawnSync(process.execPath, [GUARD], { input, encoding: 'utf8', env: { ...process.env, USERPROFILE: fakeHome, HOME: fakeHome, KIRO_HOME: '' } });
  const ev = (tool_input) => JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'execute_pwsh', tool_input });
  assert.equal(run(ev({ command: `Set-Content "${fakeHome}\\.kiro\\hooks\\x.json" 1` })).status, 2);
  assert.equal(run(ev({ command: 'git status' })).status, 0);
  assert.equal(run(ev({ path: '.kiro/hooks/lint-unit.json' })).status, 0);
  assert.equal(run('{"tool_input":null}').status, 0);
  assert.equal(run('[]').status, 0);
});

test('guard hook: text being written may mention the Kiro home; only the target path or command is checked', () => {
  const fakeHome = mk('kiro-lab-guardhome-');
  const run = (tool_name, tool_input) => spawnSync(process.execPath, [GUARD], {
    input: JSON.stringify({ hook_event_name: 'PreToolUse', tool_name, tool_input }), encoding: 'utf8',
    env: { ...process.env, USERPROFILE: fakeHome, HOME: fakeHome, KIRO_HOME: '' },
  });
  const prose = 'Global steering lives in ~/.kiro/steering/ and %USERPROFILE%\\.kiro\\steering.';
  assert.equal(run('fs_write', { path: 'apps/academy/lessons/x/lesson.md', text: prose }).status, 0);
  assert.equal(run('str_replace', { path: 'lesson.md', oldStr: 'a', newStr: prose }).status, 0);
  assert.equal(run('fs_write', { path: '~/.kiro/steering/x.md', text: 'hello' }).status, 2);
  assert.equal(run('str_replace', { path: `${fakeHome}\\.kiro\\hooks\\x.json`, oldStr: 'a', newStr: 'b' }).status, 2);
});