// Opt-in sandbox: disposable folders for a separate Kiro home and IDE data. The Lab only prepares and removes them; it never starts Kiro.
// Whether the IDE honours these settings is unverified (PM1 to PM6 in the design), so every text says so.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LabError, resolveInside, safeRemove, isInside } from './fsguard.mjs';
import { resolveKiroHome } from './kirohome.mjs';

export const SANDBOX_MARKER = '.lab-sandbox';
export const UNVERIFIED = 'Unverified: nobody has confirmed that Kiro keeps all its global files inside these folders (PM1 to PM6). Run `lab snap` before and `lab diff` after to check your real Kiro home.';

export function sandboxPaths(p) {
  const dir = path.join(p.labDir, 'sandbox');
  return { dir, kiroHome: path.join(dir, 'kiro-home'), ideUser: path.join(dir, 'ide-user'), ideExt: path.join(dir, 'ide-ext') };
}

// True when this environment already points KIRO_HOME inside the pack's sandbox folder.
export function inSandbox(p, env, home = os.homedir()) {
  const kh = resolveKiroHome(env, home);
  return kh.source === 'KIRO_HOME' && isInside(sandboxPaths(p).dir, kh.dir);
}

export function launchCommands(s, workspace) {
  const q = (v) => `'${v.replace(/'/g, "''")}'`;
  const sh = (v) => `'${v.replace(/'/g, `'\\''`)}'`;
  return {
    powershell: `$env:KIRO_HOME = ${q(s.kiroHome)}; kiro --user-data-dir ${q(s.ideUser)} --extensions-dir ${q(s.ideExt)} ${q(workspace)}`,
    posix: `KIRO_HOME=${sh(s.kiroHome)} kiro --user-data-dir ${sh(s.ideUser)} --extensions-dir ${sh(s.ideExt)} ${sh(workspace)}`,
  };
}

export function prepareSandbox(p, home = os.homedir()) {
  const s = sandboxPaths(p);
  const kh = resolveKiroHome({ KIRO_HOME: s.kiroHome }, home);
  if (kh.source !== 'KIRO_HOME') {
    throw new LabError('the sandbox folder cannot be used as KIRO_HOME', 2,
      `the Kiro home rule ignores it (${kh.source}): KIRO_HOME must be absolute, not a drive root, and not your home folder or a parent of it`,
      'move this repository to a folder that is not your home folder or one of its parents');
  }
  for (const d of ['kiro-home', 'ide-user', 'ide-ext']) fs.mkdirSync(resolveInside(s.dir, d), { recursive: true });
  fs.writeFileSync(resolveInside(s.dir, SANDBOX_MARKER), JSON.stringify({ lab: 1, createdAt: new Date().toISOString() }) + '\n');
  return { ...s, commands: launchCommands(s, path.join(p.labDir, 'workspace')) };
}

export function teardownSandbox(p) {
  const s = sandboxPaths(p);
  return safeRemove(s.dir, SANDBOX_MARKER, p.labDir);
}