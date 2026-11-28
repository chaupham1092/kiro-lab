// lab test-pack: for every built unit, start, fail the starter, apply the solution, pass, clean, and prove a fake Kiro home never changed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { copyTree } from './fsguard.mjs';
import { hashTree } from './snapshot.mjs';
import { loadUnit } from './pack.mjs';
import { startUnit, checkUnit, cleanWorkspace } from './cli.mjs';

export function testPack(p) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kiro-lab-testpack-'));
  const out = [];
  try {
    const fakeHome = path.join(tmp, 'kiro-home');
    fs.mkdirSync(path.join(fakeHome, 'settings'), { recursive: true });
    fs.mkdirSync(path.join(fakeHome, 'steering'), { recursive: true });
    fs.writeFileSync(path.join(fakeHome, 'settings', 'permissions.yaml'), 'rules: []\n');
    fs.writeFileSync(path.join(fakeHome, 'steering', 'unrelated.md'), 'house rule\n');
    const env = { KIRO_HOME: fakeHome };
    const q = { ...p, labDir: path.join(tmp, '.lab') };
    const before = hashTree(fakeHome);
    for (const u of p.pack.units.filter((x) => x.status === 'built')) {
      const fails = [];
      const { unitDir } = loadUnit(p, u.id);
      startUnit(q, u.id);
      const ws = path.join(q.labDir, 'workspace');
      if (checkUnit(q, env).ok) fails.push('starter already passes');
      copyTree(path.join(unitDir, 'solution'), ws);
      const solved = checkUnit(q, env);
      if (!solved.ok) fails.push('solution does not pass: ' + solved.results.filter((r) => r.required && r.status !== 'pass').map((r) => r.id).join(','));
      cleanWorkspace(q);
      if (fs.existsSync(ws)) fails.push('workspace still exists after clean');
      if (!fs.existsSync(path.join(q.labDir, 'progress.json'))) fails.push('progress was not kept');
      if (hashTree(fakeHome) !== before) fails.push('fake Kiro home changed');
      out.push({ id: u.id, fails });
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return out;
}