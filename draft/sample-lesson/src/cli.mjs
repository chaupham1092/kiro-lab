// Command dispatch for `lab`. Exit codes: 0 ok, 1 check or lint failed, 2 usage, 3 environment, 4 safety guard.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  LabError, readJson, resolveInside, safeRemove, copyTree, resolveKiroHome, takeSnapshot, diffSnapshots,
  hashTree, peekDir, runChecks, renderLesson, lintUnit, validateLesson, walk, isInside,
} from './lib.mjs';

const MARKER = '.lab-workspace';
const FLAGS = { '--reset': false, '--json': false, '--clean': false, '--apply': false, '--only': true, '--snapshot': true, '--pack': true };

function parseArgs(argv) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      if (!(a in FLAGS)) throw new LabError(`unknown flag ${a}`, 2, 'only the documented flags are accepted', 'run: lab help');
      if (FLAGS[a]) {
        if (i + 1 >= argv.length) throw new LabError(`${a} needs a value`, 2, '', 'run: lab help');
        flags[a.slice(2)] = argv[++i];
      } else flags[a.slice(2)] = true;
    } else pos.push(a);
  }
  return { flags, pos };
}

function openPack(flags, cwd) {
  const dir = path.resolve(flags.pack || cwd);
  const file = path.join(dir, 'pack.json');
  if (!fs.existsSync(file)) throw new LabError('no pack here', 3, `there is no pack.json in ${dir}`, 'cd into a pack folder, or pass --pack <folder>');
  const pack = readJson(file);
  if (pack.format !== 1 || !/^[a-z0-9-]+$/.test(pack.name || '')) throw new LabError('pack.json is not valid', 2, 'format must be 1 and name must be lowercase words', 'fix pack.json');
  return { dir, pack, labDir: path.join(dir, '.lab') };
}

function loadUnit(p, id) {
  if (!/^\d{2}-[a-z0-9-]{1,60}$/.test(id || '')) throw new LabError('unknown unit', 2, `"${id || ''}" is not a unit id`, `valid ids: ${p.pack.units.map((u) => u.id).join(', ')}`);
  const u = p.pack.units.find((x) => x.id === id);
  if (!u) throw new LabError('unknown unit', 2, `"${id}" is not in pack.json`, `valid ids: ${p.pack.units.map((x) => x.id).join(', ')}`);
  if (u.status !== 'built') throw new LabError(`${id} is not built yet`, 2, 'this unit is planned, so it cannot be started', 'run: lab list');
  const unitDir = resolveInside(path.join(p.dir, p.pack.unitsDir), id);
  const lesson = readJson(path.join(unitDir, 'lesson.json'));
  const errs = validateLesson(lesson);
  if (errs.length) throw new LabError('lesson.json is not valid', 2, errs.join('; '), 'run: lab lint');
  return { unitDir, lesson };
}

const readState = (p) => { const f = path.join(p.labDir, 'state.json'); return fs.existsSync(f) ? readJson(f) : null; };
const writeJson = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n'); };

function kiroHome(env) { return resolveKiroHome(env, os.homedir()); }

function latestSnapshot(p) {
  const dir = path.join(p.labDir, 'snapshots');
  if (!fs.existsSync(dir)) return null;
  const ids = fs.readdirSync(dir).sort();
  if (!ids.length) return null;
  return readJson(path.join(dir, ids[ids.length - 1], 'manifest.json'));
}

// ---------- commands ----------
export function startUnit(p, id, { reset = false } = {}) {
  const { unitDir, lesson } = loadUnit(p, id);
  const ws = path.join(p.labDir, 'workspace');
  if (fs.existsSync(ws)) {
    const st = readState(p);
    if (!reset) {
      const same = st && st.unit === id;
      throw new LabError(same ? 'this unit is already started' : 'another unit is active', 2,
        `a workspace already exists at ${ws}`, `run: lab clean, or lab start ${id} --reset to start over`);
    }
    safeRemove(ws, MARKER, p.labDir);
  }
  try {
    fs.mkdirSync(ws, { recursive: true });
    copyTree(path.join(p.dir, 'template', 'workspace-base'), ws);
    copyTree(path.join(unitDir, 'starter'), ws);
    for (const d of lesson.mkdirs) fs.mkdirSync(resolveInside(ws, d), { recursive: true });
    fs.writeFileSync(path.join(ws, 'LESSON.md'), renderLesson(fs.readFileSync(path.join(unitDir, 'lesson.md'), 'utf8'), lesson));
    writeJson(path.join(ws, MARKER), { lab: 1, pack: p.pack.name, unit: id, createdAt: new Date().toISOString() });
    writeJson(path.join(p.labDir, 'state.json'), { pack: p.pack.name, unit: id, startedAt: new Date().toISOString(), workspace: ws });
  } catch (e) {
    if (fs.existsSync(path.join(ws, MARKER))) safeRemove(ws, MARKER, p.labDir);
    else fs.rmSync(ws, { recursive: true, force: true });
    throw e instanceof LabError ? e : new LabError('could not build the workspace', 3, e.message, 'check disk space and permissions, then retry');
  }
  return ws;
}

export function checkUnit(p, env) {
  const st = readState(p);
  const ws = path.join(p.labDir, 'workspace');
  if (!st || !fs.existsSync(ws)) throw new LabError('no active unit', 2, 'there is no lab workspace', 'run: lab start <unit>');
  const { lesson } = loadUnit(p, st.unit);
  const kh = kiroHome(env);
  const out = runChecks(lesson, { workspace: ws, kiroHome: kh.dir, snapshot: latestSnapshot(p) });
  if (out.ok) {
    const f = path.join(p.labDir, 'progress.json');
    const prog = fs.existsSync(f) ? readJson(f) : {};
    prog[st.unit] = { passedAt: new Date().toISOString(), verified: out.counts.verified.pass, attested: out.counts.attested.pass };
    writeJson(f, prog);
  }
  return { unit: st.unit, ...out };
}

export function cleanWorkspace(p) {
  const ws = path.join(p.labDir, 'workspace');
  if (!fs.existsSync(ws)) return false;
  safeRemove(ws, MARKER, p.labDir);
  const st = readState(p);
  if (st) writeJson(path.join(p.labDir, 'state.json'), { ...st, cleanedAt: new Date().toISOString() });
  return true;
}

export function checkClean(p, env) {
  const st = readState(p);
  if (!st) throw new LabError('nothing to verify', 2, 'no unit was started', 'run: lab start <unit>');
  const { lesson } = loadUnit(p, st.unit);
  const kh = kiroHome(env);
  const lines = [];
  const gone = !fs.existsSync(path.join(p.labDir, 'workspace'));
  lines.push({ ok: gone, say: gone ? 'the lab workspace is gone' : 'the lab workspace is still here (run: lab clean)' });
  const pf = path.join(p.labDir, 'progress.json');
  const kept = fs.existsSync(pf) && !!readJson(pf)[st.unit];
  lines.push({ ok: true, say: kept ? 'your progress mark is kept' : 'no progress mark yet (you have not passed lab check)' });
  const snap = latestSnapshot(p);
  for (const g of lesson.ledger || []) {
    if (g.verifiedBy === 'manual') { lines.push({ ok: true, say: `${g.what}: only you can undo this. ${g.undo}` }); continue; }
    const c = lesson.checks.find((x) => x.id === g.verifiedBy);
    const r = runChecks({ checks: [c] }, { workspace: path.join(p.labDir, 'workspace'), kiroHome: kh.dir, snapshot: snap }).results[0];
    lines.push({ ok: r.status !== 'fail', say: `${g.what}: ${r.status === 'skip' ? 'not verified (' + r.saw[0] + ')' : r.status === 'pass' ? 'no leftovers found' : 'leftovers found, ' + r.saw.join('; ')}` });
  }
  return { ok: lines.every((l) => l.ok), lines };
}

export function snapTake(p, env) {
  const kh = kiroHome(env);
  if (!fs.existsSync(kh.dir)) throw new LabError('Kiro home not found', 3, `${kh.dir} does not exist`, 'open Kiro once, or skip the snapshot');
  const id = new Date().toISOString().replace(/[-:.]/g, '');
  const entries = takeSnapshot(kh.dir);
  writeJson(path.join(p.labDir, 'snapshots', id, 'manifest.json'), { id, createdAt: new Date().toISOString(), kiroHome: kh.dir, backup: false, entries });
  return { id, count: Object.keys(entries).length };
}

export function snapDiff(p, env, id) {
  const kh = kiroHome(env);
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

export function restoreAdded(p, env, only, apply) {
  const { diff, now } = snapDiff(p, env);
  const kh = kiroHome(env);
  const plan = [];
  for (const rel of diff.added) plan.push({ rel, action: 'added since the snapshot', class: now[rel].class });
  for (const rel of [...diff.changed, ...diff.removed]) plan.push({ rel, action: 'needs a backup, which this slice does not take; undo by hand', class: 'n/a', blocked: true });
  if (!apply) return { applied: [], plan };
  if (!only) throw new LabError('--apply needs --only <path>', 2, 'restore never undoes everything at once', 'run: lab restore (dry run) and pick one path');
  const item = plan.find((x) => x.rel === only);
  if (!item) throw new LabError('path not in the diff', 4, `${only} was not added since the snapshot`, 'run: lab diff');
  if (item.blocked) throw new LabError('cannot restore this path here', 4, item.action, 'undo by hand');
  const target = resolveInside(kh.dir, only);
  fs.rmSync(target, { force: true });
  return { applied: [only], plan };
}

export function lintAll(p, only) {
  const results = [];
  for (const u of p.pack.units.filter((x) => x.status === 'built' && (!only || x.id === only))) {
    const unitDir = resolveInside(path.join(p.dir, p.pack.unitsDir), u.id);
    results.push({ id: u.id, ...lintUnit({ unitDir, pack: p.pack, packDir: p.dir }) });
  }
  return results;
}

// Start, fail the starter, apply the solution, pass, clean, and prove a fake Kiro home never changed.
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
      const starter = checkUnit(q, env);
      if (starter.ok) fails.push('starter already passes');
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

// ---------- entry ----------
const HELP = `lab commands: doctor, list, start <unit> [--reset], check [--clean] [--json], clean, peek <steering|hooks|agents|settings|all>,
snap, diff [--snapshot <id>], restore [--apply --only <path>], lint [unit], test-pack. Add --pack <folder> to run from elsewhere.`;

export function main(argv, env, cwd, out = (s) => process.stdout.write(s + '\n'), err = (s) => process.stderr.write(s + '\n')) {
  try {
    if (Number(process.versions.node.split('.')[0]) < 18) throw new LabError('Node is too old', 3, `found ${process.versions.node}`, 'install Node.js 18 or newer from nodejs.org');
    const { flags, pos } = parseArgs(argv);
    const cmd = pos[0];
    if (!cmd || cmd === 'help') { out(HELP); return cmd ? 0 : 2; }
    const p = openPack(flags, cwd);
    const v = p.pack.voice || {};
    switch (cmd) {
      case 'doctor': {
        const kh = kiroHome(env);
        out(`Node ${process.versions.node}: ok`);
        out(`pack: ${p.pack.title} (${p.pack.name})`);
        fs.mkdirSync(p.labDir, { recursive: true });
        out(`.lab folder writable: ${p.labDir}`);
        out(`Kiro home resolves to: ${kh.dir} (${kh.source}); only names and counts are ever read from it`);
        out(`snapshot taken: ${latestSnapshot(p) ? 'yes' : 'no (optional: run lab snap)'}`);
        out('Reminder: open ONLY the generated lab workspace folder in Kiro, never the repository root.');
        return 0;
      }
      case 'list': {
        const f = path.join(p.labDir, 'progress.json');
        const prog = fs.existsSync(f) ? readJson(f) : {};
        for (const u of p.pack.units) out(`${u.id}  ${u.status}${prog[u.id] ? '  passed ' + prog[u.id].passedAt : ''}`);
        return 0;
      }
      case 'start': {
        const ws = startUnit(p, pos[1], { reset: !!flags.reset });
        out(v.start || 'Starting.');
        out(`Folder: ${ws}`);
        out('Next: open this folder in Kiro IDE (File, Open Folder).');
        out('If Kiro asks whether you trust the folder, choose trust: it is a throwaway folder inside this project.');
        out('Then read LESSON.md in that folder.');
        return 0;
      }
      case 'check': {
        if (flags.clean) {
          const r = checkClean(p, env);
          for (const l of r.lines) out(`${l.ok ? 'ok  ' : 'LEFT'} ${l.say}`);
          return r.ok ? 0 : 1;
        }
        const r = checkUnit(p, env);
        if (flags.json) { out(JSON.stringify(r, null, 2)); return r.ok ? 0 : 1; }
        for (const c of r.results) {
          out(`${c.status.toUpperCase().padEnd(4)} ${c.id.padEnd(3)} [${c.kind}${c.required ? '' : ', advice'}] ${c.say}`);
          if (c.status !== 'pass') { out(`       found: ${c.saw.join('; ')}`); if (c.status === 'fail' && c.hint) out(`       hint: ${c.hint}`); }
        }
        out(`${r.counts.verified.pass} of ${r.counts.verified.total} verified checks passed (the Lab saw them).`);
        out(`${r.counts.attested.pass} of ${r.counts.attested.total} attested checks passed (evidence you supplied; the Lab cannot prove where it came from).`);
        out(r.ok ? (v.pass || 'All required checks passed.') : (v.fail || 'Some required checks failed.'));
        if (r.ok) out('Next: run lab clean, then lab check --clean.');
        return r.ok ? 0 : 1;
      }
      case 'clean': {
        const did = cleanWorkspace(p);
        out(did ? (v.clean || 'Workspace removed.') : 'already clean');
        if (did) out('Next: run lab check --clean to confirm nothing was left behind.');
        return 0;
      }
      case 'peek': {
        const kh = kiroHome(env);
        const names = pos[1] === 'all' ? ['steering', 'hooks', 'agents', 'settings'] : [pos[1]];
        if (!names.every((n) => ['steering', 'hooks', 'agents', 'settings'].includes(n))) throw new LabError('unknown peek target', 2, `"${pos[1] || ''}"`, 'use steering, hooks, agents, settings or all');
        out(`Kiro home: ${kh.dir} (read only; names and counts, never contents)`);
        for (const n of names) {
          const r = peekDir(kh.dir, n);
          out(r.found ? `${n}/: ${r.files.length} file(s)` : `${n}/: not found`);
          for (const f of r.files.slice(0, 20)) out(`  ${f}`);
        }
        return 0;
      }
      case 'snap': {
        const r = snapTake(p, env);
        out(`snapshot ${r.id}: ${r.count} config and trust file(s) hashed (hashes only, no contents saved)`);
        return 0;
      }
      case 'diff': {
        const { diff } = snapDiff(p, env, flags.snapshot);
        for (const k of ['added', 'changed', 'removed']) out(`${k}: ${diff[k].length}${diff[k].map((x) => '\n  ' + x).join('')}`);
        return 0;
      }
      case 'restore': {
        const r = restoreAdded(p, env, flags.only, !!flags.apply);
        for (const x of r.plan.filter((y) => !r.applied.includes(y.rel))) out(`${x.blocked ? 'blocked' : 'would delete'}: ${x.rel} (${x.action})`);
        if (!r.plan.length) out('nothing to undo');
        if (r.applied.length) out(`deleted: ${r.applied.join(', ')}`);
        else if (r.plan.length) out('Dry run. To delete one path: lab restore --apply --only <path>');
        return 0;
      }
      case 'lint': {
        const rs = lintAll(p, pos[1]);
        let bad = false;
        for (const r of rs) {
          for (const e of r.errors) { bad = true; out(`ERROR ${r.id}: ${e}`); }
          for (const w of r.warnings) out(`warn  ${r.id}: ${w}`);
          for (const n of r.notices) out(`note  ${r.id}: ${n}`);
          if (!r.errors.length) out(`ok    ${r.id}`);
        }
        return bad ? 1 : 0;
      }
      case 'test-pack': {
        let bad = false;
        for (const r of testPack(p)) { out(`${r.fails.length ? 'FAIL' : 'ok  '} ${r.id}${r.fails.length ? ': ' + r.fails.join('; ') : ''}`); bad = bad || r.fails.length > 0; }
        return bad ? 1 : 0;
      }
      default:
        throw new LabError(`unknown command ${cmd}`, 2, '', 'run: lab help');
    }
  } catch (e) {
    if (!(e instanceof LabError)) {
      err(`Unexpected problem: ${e.message}`);
      if (env.LAB_DEBUG) err(e.stack);
      err('Next: run lab doctor, or set LAB_DEBUG=1 and retry.');
      return 3;
    }
    err(`Problem: ${e.message}`);
    if (e.why) err(`Why: ${e.why}`);
    if (e.next) err(`Next: ${e.next}`);
    return e.code;
  }
}

export { isInside, walk };
