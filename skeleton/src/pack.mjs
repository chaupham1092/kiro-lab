// Opening a pack, loading a unit, and the small state files under <pack>/.lab.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LabError, readJson, resolveInside } from './fsguard.mjs';
import { validateLesson, validatePack } from './schema.mjs';

export const SKELETON_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function openPack(flags, cwd) {
  const dir = path.resolve(flags.pack || cwd);
  const file = path.join(dir, 'pack.json');
  if (!fs.existsSync(file)) throw new LabError('no pack here', 3, `there is no pack.json in ${dir}`, 'cd into a pack folder, or pass --pack <folder>');
  const pack = readJson(file);
  const errs = validatePack(pack);
  if (errs.length) throw new LabError('pack.json is not valid', 2, errs.join('; '), 'fix pack.json');
  return { dir, pack, labDir: path.join(dir, '.lab') };
}

export function loadUnit(p, id) {
  const ids = p.pack.units.map((u) => u.id).join(', ');
  if (!/^\d{2}-[a-z0-9-]{1,60}$/.test(id || '')) throw new LabError('unknown unit', 2, `"${id || ''}" is not a unit id`, `valid ids: ${ids}`);
  const u = p.pack.units.find((x) => x.id === id);
  if (!u) throw new LabError('unknown unit', 2, `"${id}" is not in pack.json`, `valid ids: ${ids}`);
  if (u.status !== 'built') throw new LabError(`${id} is not built yet`, 2, 'this unit is planned, so it cannot be started', 'run: lab list');
  const unitDir = resolveInside(path.join(p.dir, p.pack.unitsDir), id);
  const lesson = readJson(path.join(unitDir, 'lesson.json'));
  const errs = validateLesson(lesson);
  if (errs.length) throw new LabError('lesson.json is not valid', 2, errs.join('; '), 'run: lab lint');
  return { unitDir, lesson };
}

export const readState = (p) => { const f = path.join(p.labDir, 'state.json'); return fs.existsSync(f) ? readJson(f) : null; };

export const writeJson = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n'); };

export function latestSnapshot(p) {
  const dir = path.join(p.labDir, 'snapshots');
  if (!fs.existsSync(dir)) return null;
  const ids = fs.readdirSync(dir).sort();
  if (!ids.length) return null;
  return readJson(path.join(dir, ids[ids.length - 1], 'manifest.json'));
}