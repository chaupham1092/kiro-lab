// Command dispatch for `lab`. Exit codes: 0 ok, 1 check or lint failed, 2 usage, 3 environment, 4 safety guard.
import fs from 'node:fs';
import path from 'node:path';
import { LabError, readJson, resolveInside, safeRemove, copyTree } from './fsguard.mjs';
import { homeFor, peekDir } from './kirohome.mjs';
import { snapTake, snapDiff, restoreAdded } from './snapshot.mjs';
import { runChecks } from './checks.mjs';
import { renderLesson } from './render.mjs';
import { lintUnit } from './lint.mjs';
import { openPack, loadUnit, readState, writeJson, latestSnapshot, SKELETON_DIR } from './pack.mjs';
import { say, paint } from './ui.mjs';
import { testPack } from './testpack.mjs';
import { prepareSandbox, teardownSandbox, inSandbox, UNVERIFIED } from './sandbox.mjs';
import { newPack } from './scaffold.mjs';

const MARKER = '.lab-workspace';
const FLAGS = { '--reset': false, '--json': false, '--clean': false, '--apply': false, '--teardown': false, '--kb': true, '--only': true, '--snapshot': true, '--pack': true };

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
    copyTree(path.join(SKELETON_DIR, 'template', 'workspace-base'), ws);
    fs.mkdirSync(path.join(ws, '.kiro', 'hooks'), { recursive: true });
    fs.copyFileSync(path.join(SKELETON_DIR, 'hooks', 'guard-global-kiro.mjs'), path.join(ws, '.kiro', 'hooks', 'lab-guard.mjs'));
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
  const kh = homeFor(env);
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
  const kh = homeFor(env);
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


export function lintAll(p, only) {
  const results = [];
  for (const u of p.pack.units.filter((x) => x.status === 'built' && (!only || x.id === only))) {
    const unitDir = resolveInside(path.join(p.dir, p.pack.unitsDir), u.id);
    results.push({ id: u.id, ...lintUnit({ unitDir, pack: p.pack, packDir: p.dir }) });
  }
  return results;
}

// Start, fail the starter, apply the solution, pass, clean, and prove a fake Kiro home never changed.

// ---------- entry ----------
const HELP = `lab commands: doctor, list, start <unit> [--reset], check [--clean] [--json], clean, peek <steering|hooks|agents|settings|all>,
snap, diff [--snapshot <id>], restore [--apply --only <path>], sandbox [--teardown], lint [unit], test-pack, new-pack <folder> [--kb <path>]. Add --pack <folder> to run from elsewhere.`;

export function main(argv, env, cwd, out = (s) => process.stdout.write(s + '\n'), err = (s) => process.stderr.write(s + '\n')) {
  try {
    if (Number(process.versions.node.split('.')[0]) < 18) throw new LabError('Node is too old', 3, `found ${process.versions.node}`, 'install Node.js 18 or newer from nodejs.org');
    const { flags, pos } = parseArgs(argv);
    const cmd = pos[0];
    if (!cmd || cmd === 'help') { out(HELP); return cmd ? 0 : 2; }
    if (cmd === 'new-pack') {
      if (!pos[1]) throw new LabError('new-pack needs a folder', 2, '', 'run: lab new-pack <folder> [--kb <path>]');
      const r = newPack(path.resolve(cwd, pos[1]), { kb: flags.kb && path.resolve(cwd, flags.kb) });
      out(`Pack ready: ${r.dir}`);
      out('Next: cd into it, then run: npm run lab -- lint, then npm run lab -- test-pack');
      return 0;
    }
    const p = openPack(flags, cwd);
        switch (cmd) {
      case 'doctor': {
        const kh = homeFor(env);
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
        if (loadUnit(p, pos[1]).lesson.requiresSandbox && !inSandbox(p, env)) {
          throw new LabError('this unit needs the sandbox', 4, 'it changes global Kiro files, and KIRO_HOME is not inside .lab/sandbox/', 'run: lab sandbox, then start Kiro with the printed command');
        }
        const ws = startUnit(p, pos[1], { reset: !!flags.reset });
        out(say(p.pack, 'start', 'Starting.'));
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
          out(`${paint(c.status, c.status.toUpperCase().padEnd(4), env)} ${c.id.padEnd(3)} [${c.kind}${c.required ? '' : ', advice'}] ${c.say}`);
          if (c.status !== 'pass') { out(`       found: ${c.saw.join('; ')}`); if (c.status === 'fail' && c.hint) out(`       hint: ${c.hint}`); }
        }
        out(`${r.counts.verified.pass} of ${r.counts.verified.total} verified checks passed (the Lab saw them).`);
        out(`${r.counts.attested.pass} of ${r.counts.attested.total} attested checks passed (evidence you supplied; the Lab cannot prove where it came from).`);
        out(r.ok ? say(p.pack, 'pass', 'All required checks passed.') : say(p.pack, 'fail', 'Some required checks failed.'));
        if (r.ok) out('Next: run lab clean, then lab check --clean.');
        return r.ok ? 0 : 1;
      }
      case 'clean': {
        const did = cleanWorkspace(p);
        out(did ? say(p.pack, 'clean', 'Workspace removed.') : 'already clean');
        if (did) out('Next: run lab check --clean to confirm nothing was left behind.');
        return 0;
      }
      case 'peek': {
        const kh = homeFor(env);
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
      case 'sandbox': {
        if (flags.teardown) { out(teardownSandbox(p) ? 'sandbox removed' : 'no sandbox here'); return 0; }
        const s = prepareSandbox(p);
        out(`Sandbox ready: ${s.dir}`);
        out(UNVERIFIED);
        out('PowerShell:'); out(`  ${s.commands.powershell}`);
        out('POSIX shell:'); out(`  ${s.commands.posix}`);
        out('The Lab did not start Kiro. When you are done: lab sandbox --teardown');
        return 0;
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

