// Read-only helpers for the Kiro home folder (default ~/.kiro, or KIRO_HOME when it passes the acceptance rule).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { walk } from './fsguard.mjs';

export function resolveKiroHome(env, home) {
  const v = env.KIRO_HOME;
  const def = path.join(home, '.kiro');
  if (typeof v !== 'string' || v === '') return { dir: def, source: 'default' };
  if (!path.isAbsolute(v)) return { dir: def, source: 'ignored-relative' };
  const norm = path.resolve(v);
  if (path.parse(norm).root === norm) return { dir: def, source: 'ignored-root' };
  const eq = (a, b) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);
  const h = path.resolve(home);
  const r = path.relative(norm, h); // '' when equal; no leading '..' when norm is an ancestor of h
  if (eq(norm, h) || (r !== '' && !r.startsWith('..') && !path.isAbsolute(r))) return { dir: def, source: 'ignored-contains-home' };
  return { dir: norm, source: 'KIRO_HOME' };
}

const CONFIG = new Set(['settings', 'steering', 'hooks', 'agents', 'skills', 'prompts', 'workflows', 'powers']);

export function classify(rel) {
  const first = rel.split(/[\\/]/)[0];
  if (CONFIG.has(first)) return 'config';
  if (first === 'workspace-roots') return 'trust';
  if (first === 'memories') return 'memory';
  return 'state';
}

export function peekDir(kiroHome, name) {
  const dir = path.join(kiroHome, name);
  if (!fs.existsSync(dir)) return { name, found: false, files: [] };
  const files = walk(dir, 500).map((f) => path.relative(dir, f).split(path.sep).join('/'));
  return { name, found: true, files };
}

export const homeFor = (env) => resolveKiroHome(env, os.homedir());
