// Check runner. A check never writes; each returns { status: pass|fail|skip, saw: [...] }.
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { MAX_READ, resolveInside, walk } from './fsguard.mjs';
import { parseFrontMatter } from './frontmatter.mjs';
import { takeSnapshot, diffSnapshots } from './snapshot.mjs';

function readLimited(file) {
  const st = fs.statSync(file);
  if (!st.isFile()) throw new Error('not a file');
  if (st.size > MAX_READ) throw new Error(`file is larger than ${MAX_READ} bytes`);
  return fs.readFileSync(file);
}

// The 16 trigger names in the IDE's code enum [VERIFIED-bundle, KB 07 section 3].
export const TRIGGERS = ['SessionStart', 'SessionEnd', 'Stop', 'SubagentStop', 'PreToolUse', 'PermissionRequest', 'PostToolUse', 'PreTaskExec',
  'PostTaskExec', 'PreCompact', 'PostCompact', 'UserPromptSubmit', 'PostFileCreate', 'PostFileSave', 'PostFileDelete', 'Manual'];

const readJsonFile = (file) => JSON.parse(readLimited(file).toString('utf8').replace(/^\uFEFF/, ''));

// RFC 6901: '' is the whole document; otherwise '/a/b' with ~1 for '/' and ~0 for '~'.
function pointerGet(doc, pointer) {
  if (pointer === '') return { found: true, value: doc };
  if (!pointer.startsWith('/')) throw new Error('pointer must be empty or start with /');
  let cur = doc;
  for (const raw of pointer.slice(1).split('/')) {
    const k = raw.replace(/~1/g, '/').replace(/~0/g, '~');
    if (cur === null || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, k)) return { found: false };
    cur = cur[k];
  }
  return { found: true, value: cur };
}

function hookProblems(doc) {
  const bad = [];
  if (!doc || doc.version !== 'v1') bad.push('version must be "v1"');
  if (!doc || !Array.isArray(doc.hooks) || doc.hooks.length === 0) return [...bad, 'hooks must be a list with at least one hook'];
  doc.hooks.forEach((h, i) => {
    if (!h || typeof h.name !== 'string' || h.name === '') bad.push(`hooks[${i}].name must be non-empty text`);
    if (!h || !TRIGGERS.includes(h.trigger)) bad.push(`hooks[${i}].trigger "${h && h.trigger}" is not one of the documented triggers`);
    if (!h || !h.action || !['command', 'agent'].includes(h.action.type)) bad.push(`hooks[${i}].action.type must be command or agent`);
    if (h && h.timeout !== undefined && !(Number.isInteger(h.timeout) && h.timeout >= 0)) bad.push(`hooks[${i}].timeout must be a non-negative integer`);
  });
  return bad;
}

function taskProblems(text) {
  const bad = [];
  const at = text.search(/^## Task Dependency Graph\s*$/m);
  const body = at === -1 ? text : text.slice(0, at);
  let fence = false, boxes = 0;
  for (const line of body.split(/\r?\n/)) {
    if (/^```/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    if (/^#{2,3} Task \d/.test(line)) bad.push(`"${line.trim()}" is a heading; tasks must use checkbox format`);
    const m = /^\s*- \[(.)\]/.exec(line);
    if (m) { boxes++; if (!' x-~'.includes(m[1])) bad.push(`malformed checkbox: ${line.trim().slice(0, 40)}`); }
  }
  if (!boxes) bad.push('no checkbox tasks found');
  if (at === -1) { bad.push('missing ## Task Dependency Graph'); return bad; }
  const block = /```json\r?\n([\s\S]*?)\r?\n```/.exec(text.slice(at));
  let g = null;
  try { g = block && JSON.parse(block[1]); } catch { /* reported below */ }
  if (!g || !Array.isArray(g.waves) || g.waves.length === 0) bad.push('the graph needs a json block with a non-empty waves list');
  return bad;
}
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
