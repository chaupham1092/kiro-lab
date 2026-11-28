import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { prepareSandbox, teardownSandbox, sandboxPaths, launchCommands, inSandbox, SANDBOX_MARKER } from '../src/sandbox.mjs';
import { hashTree } from '../src/snapshot.mjs';
import { LabError, walk } from '../src/fsguard.mjs';
import { scratch, packObj, lab, UNIT } from './helpers.mjs';

const hashOutsideLab = (pack) => JSON.stringify(walk(pack).filter((f) => !f.startsWith(path.join(pack, '.lab'))).map((f) => [path.relative(pack, f), fs.readFileSync(f, 'utf8')]));

test('lab-engine 2.1/2.2: prepare creates the three folders and a marker, prints both shells, writes only inside .lab', () => {
  const s = scratch();
  const p = packObj(s.pack);
  const before = hashOutsideLab(s.pack), kh0 = hashTree(s.kh);
  const r = prepareSandbox(p);
  for (const d of ['kiro-home', 'ide-user', 'ide-ext']) assert.ok(fs.statSync(path.join(p.labDir, 'sandbox', d)).isDirectory(), d);
  assert.ok(fs.existsSync(path.join(p.labDir, 'sandbox', SANDBOX_MARKER)));
  assert.match(r.commands.powershell, /^\$env:KIRO_HOME = '.*kiro-home'; kiro --user-data-dir '.*ide-user' --extensions-dir '.*ide-ext' /);
  assert.match(r.commands.posix, /^KIRO_HOME='.*kiro-home' kiro --user-data-dir '.*ide-user' --extensions-dir '.*ide-ext' /);
  assert.equal(hashOutsideLab(s.pack), before);
  assert.equal(hashTree(s.kh), kh0);
  prepareSandbox(p); // running twice is fine
});

test('lab-engine 2.2: a planned KIRO_HOME that the Kiro rule rejects gives exit code 2 and names the rule', () => {
  const s = scratch();
  const p = packObj(s.pack);
  const fakeHome = path.join(sandboxPaths(p).kiroHome, 'inner'); // home inside the sandbox: the sandbox folder would contain home
  assert.throws(() => prepareSandbox(p, fakeHome), (e) => e instanceof LabError && e.code === 2 && /Kiro home rule/.test(e.why));
  assert.equal(fs.existsSync(sandboxPaths(p).dir), false);
});

test('lab-engine 2.3: teardown removes the sandbox only when the marker exists', () => {
  const s = scratch();
  const p = packObj(s.pack);
  assert.equal(teardownSandbox(p), false);
  prepareSandbox(p);
  assert.equal(teardownSandbox(p), true);
  assert.equal(fs.existsSync(sandboxPaths(p).dir), false);
  prepareSandbox(p);
  fs.rmSync(path.join(sandboxPaths(p).dir, SANDBOX_MARKER));
  assert.throws(() => teardownSandbox(p), (e) => e.code === 4);
  assert.ok(fs.existsSync(sandboxPaths(p).kiroHome));
});

test('launch commands quote apostrophes for each shell', () => {
  const c = launchCommands({ kiroHome: "/a'b/k", ideUser: '/a/u', ideExt: '/a/e' }, '/w');
  assert.ok(c.powershell.includes("'/a''b/k'"));
  assert.ok(c.posix.includes("'/a'\\''b/k'"));
});

test('CLI: lab sandbox prints the unverified notice, never starts Kiro; teardown removes; start gate for requiresSandbox', () => {
  const s = scratch();
  const p = packObj(s.pack);
  const a = lab(s.pack, ['sandbox'], s.env);
  assert.equal(a.code, 0, a.err);
  assert.match(a.out, /Unverified/); assert.match(a.out, /PowerShell:/); assert.match(a.out, /POSIX shell:/); assert.match(a.out, /did not start Kiro/);
  // gate
  const lj = path.join(s.pack, 'lessons', UNIT, 'lesson.json');
  const j = JSON.parse(fs.readFileSync(lj, 'utf8')); j.requiresSandbox = true; fs.writeFileSync(lj, JSON.stringify(j));
  const g = lab(s.pack, ['start', UNIT], s.env);
  assert.equal(g.code, 4); assert.match(g.err, /lab sandbox/);
  assert.equal(fs.existsSync(path.join(p.labDir, 'workspace')), false);
  assert.equal(inSandbox(p, { KIRO_HOME: sandboxPaths(p).kiroHome }), true);
  assert.equal(inSandbox(p, s.env), false);
  const ok = lab(s.pack, ['start', UNIT], { KIRO_HOME: sandboxPaths(p).kiroHome });
  assert.equal(ok.code, 0, ok.err);
  lab(s.pack, ['clean'], s.env);
  const t = lab(s.pack, ['sandbox', '--teardown'], s.env);
  assert.equal(t.code, 0); assert.match(t.out, /sandbox removed/);
  assert.equal(fs.existsSync(sandboxPaths(p).dir), false);
});