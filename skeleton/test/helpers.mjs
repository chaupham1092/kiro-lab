// Shared test helpers. Everything runs in throwaway folders under the OS temp folder with KIRO_HOME pointed at a fake home.
// The real ~/.kiro is never read or written. No dependencies: seeded loops stand in for a property-test library.
import { after } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readJson, copyTree } from '../src/fsguard.mjs';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '../..');
export const SKELETON_SRC = path.join(REPO, 'skeleton');
export const PACK_SRC = path.join(REPO, 'apps', 'academy');
export const KB_SRC = path.join(REPO, '.kiro', 'reference', 'kiro-knowledge');
export const UNIT = '02-steering-house-rules';

const temps = [];
after(() => { for (const t of temps) fs.rmSync(t, { recursive: true, force: true }); });

export function mk(prefix = 'kiro-lab-test-') { const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix)); temps.push(d); return d; }

// Small LCG for property tests.
export function rnd(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; }

// Runs fn(rand, i) for n cases from a seed; a failure message gets the seed and case index added.
export function seeded(seed, n, fn) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    try { fn(r, i); } catch (e) { e.message = `[seed ${seed}, case ${i}] ${e.message}`; throw e; }
  }
}

// Scratch repo: <root>/skeleton, <root>/apps/academy (no .lab), <root>/.kiro/reference/kiro-knowledge (3 files), and a fake Kiro home.
export function scratch() {
  const root = mk();
  const skeleton = path.join(root, 'skeleton');
  for (const part of ['bin', 'src', 'template', 'hooks', 'web']) copyTree(path.join(SKELETON_SRC, part), path.join(skeleton, part));
  const pack = path.join(root, 'apps', 'academy');
  fs.mkdirSync(pack, { recursive: true });
  // Pinned fixture: only UNIT is built, every other unit is planned, so engine tests do not change as content grows.
  copyTree(path.join(PACK_SRC, 'lessons', UNIT), path.join(pack, 'lessons', UNIT));
  fs.copyFileSync(path.join(PACK_SRC, 'package.json'), path.join(pack, 'package.json'));
  const packJson = readJson(path.join(PACK_SRC, 'pack.json'));
  packJson.units = packJson.units.map((u) => ({ ...u, status: u.id === UNIT ? 'built' : 'planned' }));
  fs.writeFileSync(path.join(pack, 'pack.json'), JSON.stringify(packJson, null, 2) + '\n');
  const kb = path.join(root, '.kiro', 'reference', 'kiro-knowledge');
  fs.mkdirSync(kb, { recursive: true });
  for (const f of ['06-steering.md', '11-permissions-sandbox-kiroignore.md', '21-config-scopes-and-precedence.md']) fs.copyFileSync(path.join(KB_SRC, f), path.join(kb, f));
  const kh = path.join(root, 'kiro-home');
  for (const d of ['settings', 'steering', 'workspace-roots', 'sessions']) fs.mkdirSync(path.join(kh, d), { recursive: true });
  fs.writeFileSync(path.join(kh, 'settings', 'permissions.yaml'), 'rules: []\n');
  fs.writeFileSync(path.join(kh, 'steering', 'unrelated.md'), 'my global rule\n');
  fs.writeFileSync(path.join(kh, 'sessions', 's1.json'), '{}');
  return { root, skeleton, pack, kh, env: { KIRO_HOME: kh } };
}

export const packObj = (pack) => ({ dir: pack, pack: readJson(path.join(pack, 'pack.json')), labDir: path.join(pack, '.lab') });
export const lessonOf = (pack) => readJson(path.join(pack, 'lessons', UNIT, 'lesson.json'));
export const statusOf = (res) => Object.fromEntries(res.results.map((r) => [r.id, r.status]));

// Runs the CLI as a child process. The pack folder is <root>/apps/<name>; the engine lives in <root>/skeleton.
export function lab(pack, args, env, input) {
  const bin = path.resolve(pack, '..', '..', 'skeleton', 'bin', 'lab.mjs');
  const r = spawnSync(process.execPath, [bin, ...args], { cwd: pack, env: { ...process.env, ...env }, encoding: 'utf8', input });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
