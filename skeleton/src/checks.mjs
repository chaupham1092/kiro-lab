// Check runner. A check never writes; each returns { status: pass|fail|skip, saw: [...] }.
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { MAX_READ, resolveInside, walk } from './fsguard.mjs';
import { parseFrontMatter } from './frontmatter.mjs';
import { TRIGGERS, pointerGet, hookProblems, taskProblems } from '../web/validators.mjs';
import { takeSnapshot, diffSnapshots } from './snapshot.mjs';

function readLimited(file) {
  const st = fs.statSync(file);
  if (!st.isFile()) throw new Error('not a file');
  if (st.size > MAX_READ) throw new Error(`file is larger than ${MAX_READ} bytes`);
  return fs.readFileSync(file);
}

export { TRIGGERS };

const readJsonFile = (file) => JSON.parse(readLimited(file).toString('utf8').replace(/^\uFEFF/, ''));

export function runCheck(c, ctx) {
  try {
    switch (c.type) {
      case 'file-exists': {
        const p = resolveInside(ctx.workspace, c.path);
        const ok = fs.existsSync(p) && fs.statSync(p).isFile();
        return { status: ok ? 'pass' : 'fail', saw: [ok ? 'file found' : 'file not found'] };
      }
      case 'file-absent': {
        const p = resolveInside(ctx.workspace, c.path);
        const ok = !fs.existsSync(p);
        return { status: ok ? 'pass' : 'fail', saw: [ok ? 'file not present' : 'file is present'] };
      }
      case 'file-matches': {
        const p = resolveInside(ctx.workspace, c.path);
        if (!fs.existsSync(p)) return { status: 'fail', saw: ['file not found'] };
        const text = readLimited(p).toString('utf8');
        const found = new RegExp(c.pattern, c.flags || '').test(text);
        const ok = c.negate ? !found : found;
        return { status: ok ? 'pass' : 'fail', saw: [`file has ${text.length} characters`, `text ${found ? 'found' : 'not found'}`] };
      }
      case 'front-matter': {
        const p = resolveInside(ctx.workspace, c.path);
        if (!fs.existsSync(p)) return { status: 'fail', saw: ['file not found'] };
        const fm = parseFrontMatter(readLimited(p).toString('utf8'));
        const saw = [];
        if (!fm.ok) return { status: 'fail', saw: ['no front matter block found'] };
        const needZero = c.startsAtByteZero !== false;
        if (needZero && !fm.startsAtByteZero) saw.push(fm.bom ? 'a byte-order mark sits before the first ---' : 'something sits before the first ---');
        for (const [k, v] of Object.entries(c.equals || {})) {
          if (fm.data[k] !== v) saw.push(`${k} is ${fm.data[k] === undefined ? 'missing' : JSON.stringify(fm.data[k])}`);
        }
        return saw.length ? { status: 'fail', saw } : { status: 'pass', saw: ['front matter starts at the first byte and matches'] };
      }
      case 'global-absent': {
        const dir = resolveInside(ctx.kiroHome, c.dir);
        if (!fs.existsSync(dir)) return { status: 'pass', saw: ['folder not found'] };
        const re = new RegExp(c.pattern);
        const hits = [];
        const files = walk(dir, 500);
        for (const f of files) {
          let hit = re.test(path.basename(f));
          if (!hit) {
            try { hit = fs.statSync(f).size <= MAX_READ && re.test(fs.readFileSync(f, 'utf8')); } catch { /* unreadable: ignore */ }
          }
          if (hit) hits.push(path.relative(dir, f).split(path.sep).join('/'));
        }
        return { status: hits.length ? 'fail' : 'pass', saw: [`${files.length} file(s) looked at`, `${hits.length} match(es)`, ...hits.slice(0, 5)] };
      }
      case 'snapshot-clean': {
        if (!ctx.snapshot) return { status: 'skip', saw: ['no snapshot taken (run lab snap before the lesson)'] };
        const d = diffSnapshots(ctx.snapshot.entries, takeSnapshot(ctx.kiroHome), c.classes);
        const n = d.added.length + d.removed.length + d.changed.length;
        return { status: n ? 'fail' : 'pass', saw: [`${d.added.length} added, ${d.changed.length} changed, ${d.removed.length} removed`] };
      }
      case 'json-valid': {
        const p = resolveInside(ctx.workspace, c.path);
        if (!fs.existsSync(p)) return { status: 'fail', saw: ['file not found'] };
        try { readJsonFile(p); } catch (e) { return { status: 'fail', saw: [`not valid JSON: ${e.message}`] }; }
        return { status: 'pass', saw: ['valid JSON'] };
      }
      case 'json-equals': {
        const p = resolveInside(ctx.workspace, c.path);
        if (!fs.existsSync(p)) return { status: 'fail', saw: ['file not found'] };
        let doc;
        try { doc = readJsonFile(p); } catch (e) { return { status: 'fail', saw: [`not valid JSON: ${e.message}`] }; }
        const r = pointerGet(doc, c.pointer);
        if (!r.found) return { status: 'fail', saw: [`nothing at ${c.pointer}`] };
        const ok = isDeepStrictEqual(r.value, c.value);
        return { status: ok ? 'pass' : 'fail', saw: [ok ? `${c.pointer || '(whole file)'} matches` : `${c.pointer || '(whole file)'} is ${JSON.stringify(r.value).slice(0, 80)}`] };
      }
      case 'hook-schema': {
        const p = resolveInside(ctx.workspace, c.path);
        if (!fs.existsSync(p)) return { status: 'fail', saw: ['file not found'] };
        let doc;
        try { doc = readJsonFile(p); } catch (e) { return { status: 'fail', saw: [`not valid JSON: ${e.message}`] }; }
        const bad = hookProblems(doc);
        return bad.length ? { status: 'fail', saw: bad } : { status: 'pass', saw: [`${doc.hooks.length} hook(s) match the v1 schema`] };
      }
      case 'tasks-format': {
        const p = resolveInside(ctx.workspace, c.path);
        if (!fs.existsSync(p)) return { status: 'fail', saw: ['file not found'] };
        const bad = taskProblems(readLimited(p).toString('utf8'));
        return bad.length ? { status: 'fail', saw: bad } : { status: 'pass', saw: ['task list format is valid'] };
      }      default:
        return { status: 'fail', saw: [`unknown check type ${c.type}`] };
    }
  } catch (e) {
    return { status: 'fail', saw: [e.why ? `${e.message}: ${e.why}` : e.message] };
  }
}

export function runChecks(lesson, ctx) {
  const results = lesson.checks.map((c) => ({ id: c.id, kind: c.kind, required: c.required !== false, say: c.say, hint: c.hint, ...runCheck(c, ctx) }));
  const counts = { verified: { pass: 0, total: 0 }, attested: { pass: 0, total: 0 } };
  for (const r of results) {
    if (r.status === 'skip') continue;
    counts[r.kind].total++;
    if (r.status === 'pass') counts[r.kind].pass++;
  }
  const ok = results.every((r) => !r.required || r.status === 'pass');
  return { results, counts, ok };
}
