// Hash-only snapshots of config and trust files in the Kiro home, diff, and one-path restore.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { LabError, walk, readJson, resolveInside } from './fsguard.mjs';
import { classify, homeFor } from './kirohome.mjs';
import { writeJson, latestSnapshot } from './pack.mjs';

export function takeSnapshot(kiroHome) {
  const entries = {};
  for (const f of walk(kiroHome)) {
    const rel = path.relative(kiroHome, f).split(path.sep).join('/');
    const cls = classify(rel);
    if (cls !== 'config' && cls !== 'trust') continue;
    const buf = fs.readFileSync(f);
    entries[rel] = { sha256: crypto.createHash('sha256').update(buf).digest('hex'), size: buf.length, class: cls };
  }
  return entries;
}

export function diffSnapshots(before, after, classes = ['config', 'trust']) {
  const d = { added: [], removed: [], changed: [] };
  const keep = (e) => classes.includes(e.class);
  for (const [k, v] of Object.entries(after)) {
    if (!keep(v)) continue;
    if (!before[k]) d.added.push(k);
    else if (before[k].sha256 !== v.sha256) d.changed.push(k);
  }
  for (const [k, v] of Object.entries(before)) if (keep(v) && !after[k]) d.removed.push(k);
  for (const l of Object.values(d)) l.sort();
  return d;
}

export function hashTree(dir) {
  const h = crypto.createHash('sha256');
  for (const f of walk(dir, 100000).sort()) {
    h.update(path.relative(dir, f).split(path.sep).join('/'));
    h.update(fs.readFileSync(f));
  }
  return h.digest('hex');
}

export function snapTake(p, env) {
  const kh = homeFor(env);
  if (!fs.existsSync(kh.dir)) throw new LabError('Kiro home not found', 3, `${kh.dir} does not exist`, 'open Kiro once, or skip the snapshot');
  const id = new Date().toISOString().replace(/[-:.]/g, '');
  const entries = takeSnapshot(kh.dir);
  writeJson(path.join(p.labDir, 'snapshots', id, 'manifest.json'), { id, createdAt: new Date().toISOString(), kiroHome: kh.dir, backup: false, entries });
  return { id, count: Object.keys(entries).length };
}

export function snapDiff(p, env, id) {
  const kh = homeFor(env);
  let snap;
  if (id) {
    if (!/^[0-9TZ]+$/.test(id)) throw new LabError('bad snapshot id', 2, '', 'run: lab diff');
    snap = readJson(path.join(p.labDir, 'snapshots', id, 'manifest.json'));
  } else snap = latestSnapshot(p);
  if (!snap) throw new LabError('no snapshot', 2, 'nothing to compare with', 'run: lab snap first');
  if (path.resolve(snap.kiroHome) !== path.resolve(kh.dir)) throw new LabError('snapshot belongs to a different Kiro home', 2, `${snap.kiroHome} is not ${kh.dir}`, 'use the same KIRO_HOME or take a new snapshot');
  const now = takeSnapshot(kh.dir);
  return { diff: diffSnapshots(snap.entries, now), now, snap };
}

// Dry run lists candidates. --apply needs --only <path> and deletes exactly that one added path.
export function restoreAdded(p, env, only, apply) {
  const { diff, now } = snapDiff(p, env);
  const kh = homeFor(env);
  const plan = [];
  for (const rel of diff.added) plan.push({ rel, action: 'added since the snapshot', class: now[rel].class });
  for (const rel of [...diff.changed, ...diff.removed]) plan.push({ rel, action: 'needs a backup, which this slice does not take; undo by hand', class: 'n/a', blocked: true });
  if (!apply) return { applied: [], plan };
  if (!only) throw new LabError('--apply needs --only <path>', 2, 'restore acts on one path per run', 'run: lab restore (dry run) and pick one path');
  const item = plan.find((x) => x.rel === only);
  if (!item) throw new LabError('path not in the diff', 4, `${only} was not added since the snapshot`, 'run: lab diff');
  if (item.blocked) throw new LabError('cannot restore this path here', 4, item.action, 'undo by hand');
  fs.rmSync(resolveInside(kh.dir, only), { force: true });
  return { applied: [only], plan };
}
