// Path safety, safe deletion and small file helpers. Every write the Lab makes goes through these guards.
import fs from 'node:fs';
import path from 'node:path';

export class LabError extends Error {
  constructor(what, code, why = '', next = '') {
    super(what);
    this.code = code; // 1 check failed, 2 usage, 3 environment, 4 safety guard
    this.why = why;
    this.next = next;
  }
}

export const MAX_READ = 1024 * 1024;

export function resolveInside(root, rel) {
  if (typeof rel !== 'string' || rel === '') throw new LabError('path not allowed', 4, 'empty or non-text path');
  if (rel.includes('\0')) throw new LabError('path not allowed', 4, 'NUL byte');
  if (rel.includes(':')) throw new LabError('path not allowed', 4, 'colon in path');
  if (path.isAbsolute(rel) || /^[a-zA-Z]:/.test(rel) || /^[\\/]{2}/.test(rel) || rel.startsWith('/') || rel.startsWith('\\')) {
    throw new LabError('path not allowed', 4, 'absolute path');
  }
  const base = path.resolve(root);
  const full = path.resolve(base, rel);
  const r = path.relative(base, full);
  if (r === '..' || r.startsWith('..' + path.sep) || path.isAbsolute(r)) throw new LabError('path not allowed', 4, 'leaves the folder');
  let cur = base;
  for (const part of r.split(path.sep).filter(Boolean)) {
    cur = path.join(cur, part);
    let st;
    try { st = fs.lstatSync(cur); } catch { break; }
    if (st.isSymbolicLink()) throw new LabError('path not allowed', 4, 'symbolic link in path');
  }
  return full;
}

export function isInside(root, target) {
  const r = path.relative(path.resolve(root), path.resolve(target));
  return r !== '' && r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r);
}

// Deletes dir only when it holds the marker file and sits strictly inside allowedRoot.
export function safeRemove(dir, markerName, allowedRoot) {
  let st;
  try { st = fs.lstatSync(dir); } catch { return false; }
  if (st.isSymbolicLink() || !st.isDirectory()) throw new LabError('refused to delete', 4, 'target is a link or not a folder');
  if (!isInside(allowedRoot, dir)) throw new LabError('refused to delete', 4, 'target is outside the lab folder');
  if (!fs.existsSync(path.join(dir, markerName))) throw new LabError('refused to delete', 4, 'marker file missing');
  fs.rmSync(dir, { recursive: true, force: true });
  return true;
}

export function copyTree(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isSymbolicLink()) continue;
    if (e.isDirectory()) copyTree(s, d);
    else if (e.isFile()) fs.copyFileSync(s, d);
  }
}

export function walk(dir, limit = 5000) {
  const out = [];
  const rec = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (out.length >= limit) return;
      if (e.isSymbolicLink()) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) rec(p);
      else if (e.isFile()) out.push(p);
    }
  };
  if (fs.existsSync(dir)) rec(dir);
  return out;
}

export function readJson(file) {
  const st = fs.statSync(file);
  if (st.size > 256 * 1024) throw new LabError(`${path.basename(file)} is too large`, 2);
  let t = fs.readFileSync(file, 'utf8');
  if (t.charCodeAt(0) === 0xfeff) t = t.slice(1);
  try { return JSON.parse(t); } catch (e) { throw new LabError(`${path.basename(file)} is not valid JSON`, 2, e.message); }
}
