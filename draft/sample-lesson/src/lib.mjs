// Kiro Lab engine slice: pure helpers used by bin/lab.mjs. Zero dependencies.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export class LabError extends Error {
  constructor(what, code, why = '', next = '') {
    super(what);
    this.code = code; // 1 check failed, 2 usage, 3 environment, 4 safety guard
    this.why = why;
    this.next = next;
  }
}

export const MAX_READ = 1024 * 1024;
export const CHECK_TYPES = ['file-exists', 'file-absent', 'file-matches', 'front-matter', 'global-absent', 'snapshot-clean'];
export const KB_LABELS = ['DOCS', 'VERIFIED', 'VERIFIED-bundle', 'VERIFIED-run'];

// ---------- front matter ----------
export function parseFrontMatter(text) {
  const bom = text.charCodeAt(0) === 0xfeff;
  const t = bom ? text.slice(1) : text;
  const lines = t.split(/\r?\n/);
  let k = 0;
  while (k < lines.length && lines[k].trim() === '') k++;
  const out = { ok: false, startsAtByteZero: false, bom, data: {}, body: t };
  if (k >= lines.length || !/^[ \t]*---[ \t]*$/.test(lines[k])) return out;
  let j = k + 1;
  while (j < lines.length && !/^---[ \t]*$/.test(lines[j])) j++;
  if (j >= lines.length) return out;
  out.ok = true;
  out.startsAtByteZero = !bom && k === 0 && lines[0].startsWith('---');
  out.body = lines.slice(j + 1).join('\n');
  for (const line of lines.slice(k + 1, j)) {
    const m = /^([A-Za-z][\w-]*):[ \t]*(.*)$/.exec(line);
    if (m) out.data[m[1]] = parseScalar(m[2].trim());
  }
  return out;
}

function parseScalar(v) {
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    return inner === '' ? [] : inner.split(',').map((s) => parseScalar(s.trim()));
  }
  if ((v.startsWith('"') && v.endsWith('"') && v.length >= 2) || (v.startsWith("'") && v.endsWith("'") && v.length >= 2)) return v.slice(1, -1);
  return v;
}

export function serializeFrontMatter(data) {
  const lines = Object.entries(data).map(([k, v]) =>
    `${k}: ${Array.isArray(v) ? '[' + v.map((x) => JSON.stringify(String(x))).join(', ') + ']' : JSON.stringify(String(v))}`);
  return `---\n${lines.join('\n')}\n---\n`;
}

// ---------- path safety ----------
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

// ---------- Kiro home (read-only helpers) ----------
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

export function peekDir(kiroHome, name) {
  const dir = path.join(kiroHome, name);
  if (!fs.existsSync(dir)) return { name, found: false, files: [] };
  const files = walk(dir, 500).map((f) => path.relative(dir, f).split(path.sep).join('/'));
  return { name, found: true, files };
}

// ---------- checks ----------
function readLimited(file) {
  const st = fs.statSync(file);
  if (!st.isFile()) throw new Error('not a file');
  if (st.size > MAX_READ) throw new Error(`file is larger than ${MAX_READ} bytes`);
  return fs.readFileSync(file);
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
      default:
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

// ---------- schema ----------
export function validateLesson(l) {
  const errs = [];
  const need = (cond, msg) => { if (!cond) errs.push(msg); };
  need(l && l.format === 1, 'format must be 1');
  need(/^\d{2}-[a-z0-9-]{1,60}$/.test(l.id || ''), 'id must look like 02-name');
  need(['P', 'G', 'A'].includes(l.scope), 'scope must be P, G or A');
  need(Array.isArray(l.exercises) && l.exercises.length > 0, 'exercises missing');
  for (const [i, e] of (l.exercises || []).entries()) need(['P', 'G', 'A', 'G-read', 'G-sandbox'].includes(e.scope), `exercises[${i}].scope missing or invalid`);
  need(Array.isArray(l.mkdirs), 'mkdirs must be a list');
  need(Array.isArray(l.kb) && l.kb.length > 0, 'kb references missing');
  const ids = new Set();
  for (const [i, c] of (l.checks || []).entries()) {
    need(typeof c.id === 'string' && !ids.has(c.id), `checks[${i}].id missing or duplicate`);
    ids.add(c.id);
    need(['verified', 'attested'].includes(c.kind), `checks[${i}].kind must be verified or attested`);
    need(CHECK_TYPES.includes(c.type), `checks[${i}].type "${c.type}" is not in the closed set`);
    need(typeof c.say === 'string' && c.say.length > 0, `checks[${i}].say missing`);
    if (c.pattern !== undefined) need(typeof c.pattern === 'string' && c.pattern.length <= 200, `checks[${i}].pattern too long or not text`);
  }
  for (const [i, g] of (l.ledger || []).entries()) {
    need(g.undo && g.verifiedBy, `ledger[${i}] needs undo and verifiedBy`);
    need(g.verifiedBy === 'manual' || ids.has(g.verifiedBy), `ledger[${i}].verifiedBy must be a check id or "manual"`);
  }
  return errs;
}

// ---------- render ----------
export function renderBanner(l) {
  const lines = [`> **Scope: ${l.scope} (${l.scope === 'P' ? 'project only' : l.scope === 'G' ? 'writes user-level Kiro state' : 'account or cloud'}).** This lesson writes its own files only inside this folder.`];
  if (l.ledger && l.ledger.length) {
    lines.push('> Kiro itself may also write the following. For each: what, where, how to undo.');
    for (const g of l.ledger) lines.push(`> - ${g.what}: \`${g.where}\`. Undo: ${g.undo}${g.verifiedBy === 'manual' ? ' (only you can do this; the Lab cannot)' : ''}.`);
  }
  lines.push('> Optional: run `lab snap` before you start to see exactly what changed later.');
  return lines.join('\n');
}

export function renderChecklist(l) {
  return l.checks.map((c) => {
    const tag = c.kind === 'verified' ? 'the Lab can see this' : 'evidence you supply';
    return `- [ ] ${c.say} (${tag}${c.required === false ? '; advice only' : ''})`;
  }).join('\n');
}

export function renderLesson(lessonMd, l) {
  return `${renderBanner(l)}\n\n${lessonMd.replace('{{checks}}', renderChecklist(l))}`;
}

// ---------- lint ----------
const j = (...p) => p.join('');
export const BANNED = [j('as an ', 'AI'), j('language ', 'model'), j('generated by ', 'AI'), j('AI-', 'generated'), j('written by ', 'AI'), j('Co-authored', '-by'), j('Chat', 'GPT'), j('Cla', 'ude')];

export function findProvenance(text) {
  const low = text.toLowerCase();
  return BANNED.filter((b) => low.includes(b.toLowerCase()));
}

export function sections(md) {
  const out = [];
  let cur = null;
  let fence = false;
  for (const line of md.split(/\r?\n/)) {
    if (/^```/.test(line)) fence = !fence;
    const m = !fence && /^## (.+)$/.exec(line);
    if (m) { cur = { title: m[1].trim(), body: [] }; out.push(cur); } else if (cur) cur.body.push(line);
  }
  return out.map((s) => ({ title: s.title, body: s.body.join('\n') }));
}

const words = (t) => t.toLowerCase().replace(/[`*_>#|\-\[\]()]/g, ' ').split(/\s+/).filter(Boolean);

export function overlapRun(text, kbTexts, n = 25) {
  const grams = new Set();
  for (const k of kbTexts) { const w = words(k); for (let i = 0; i + n <= w.length; i++) grams.add(w.slice(i, i + n).join(' ')); }
  const w = words(text);
  for (let i = 0; i + n <= w.length; i++) if (grams.has(w.slice(i, i + n).join(' '))) return true;
  return false;
}

export function lintUnit({ unitDir, pack, packDir }) {
  const errors = [];
  const warnings = [];
  const notices = [];
  const lessonJson = readJson(path.join(unitDir, 'lesson.json'));
  const md = fs.readFileSync(path.join(unitDir, 'lesson.md'), 'utf8');
  for (const e of validateLesson(lessonJson)) errors.push(`lesson.json: ${e}`);
  for (const part of ['lesson.md', 'lesson.json', 'starter', 'solution']) if (!fs.existsSync(path.join(unitDir, part))) errors.push(`missing ${part}`);

  const required = pack.unitTypes.lesson;
  const secs = sections(md);
  const titles = secs.map((s) => s.title);
  if (JSON.stringify(titles) !== JSON.stringify(required)) errors.push(`sections must be exactly, in order: ${required.join(' | ')} (found: ${titles.join(' | ')})`);
  const get = (t) => secs.find((s) => s.title === t);
  if (get('Worked example') && !/```/.test(get('Worked example').body)) errors.push('Worked example has no fenced code block');
  const cy = get('Check yourself');
  if (cy && (cy.body.match(/<details>/g) || []).length < 2) errors.push('Check yourself needs at least two <details> reflection blocks');
  const iChecks = md.indexOf('{{checks}}');
  const iTurn = md.indexOf('## Your turn');
  if (iChecks === -1) errors.push('{{checks}} placeholder missing');
  else if (iTurn === -1 || iChecks < iTurn) errors.push('{{checks}} must come after the Your turn section');
  if (titles[0] !== 'Why this matters') errors.push('unit must open with Why this matters (no quiz first)');

  // scope rules
  const sandbox = lessonJson.requiresSandbox === true;
  const incidental = (lessonJson.ledger || []).some((g) => g.kind === 'incidental' && g.undo);
  for (const e of lessonJson.exercises || []) if (e.scope === 'G' && !sandbox && !incidental) errors.push(`exercise ${e.id} is scope G without sandbox or incidental ledger entry`);
  for (const g of lessonJson.ledger || []) if (g.verifiedBy === 'manual') notices.push(`ledger "${g.id}" is manual: the unit must say only the learner can undo it`);

  // knowledge base refs
  const kbDir = path.resolve(packDir, pack.knowledgeBase);
  const kbTexts = [];
  for (const r of lessonJson.kb || []) {
    if (!KB_LABELS.includes(r.label)) errors.push(`kb ref ${r.file} ${r.section}: label "${r.label}" not allowed (UNCERTAIN belongs in uncertainDeps)`);
    const f = path.join(kbDir, r.file);
    if (!fs.existsSync(f)) errors.push(`kb file not found: ${r.file}`);
    else {
      const t = fs.readFileSync(f, 'utf8');
      kbTexts.push(t);
      if (!(get('Sources') && get('Sources').body.includes(r.file))) errors.push(`Sources does not list ${r.file}`);
    }
  }
  // UNCERTAIN consistency: every cited id appears in lesson.md and the reverse
  const declared = new Set((lessonJson.uncertainDeps || []).map((u) => u.id));
  const cited = new Set([...md.matchAll(/\((X\d+|agents-perms-\d+)\)/g)].map((m) => m[1]));
  for (const id of declared) if (!cited.has(id)) errors.push(`uncertainDeps ${id} is not cited in lesson.md`);
  for (const id of cited) if (!declared.has(id)) errors.push(`lesson.md cites ${id} but uncertainDeps does not list it`);

  // provenance across learner-visible files of the unit
  const visible = [path.join(unitDir, 'lesson.md'), ...walk(path.join(unitDir, 'starter')), ...walk(path.join(unitDir, 'solution'))];
  for (const f of visible) {
    const hit = findProvenance(fs.readFileSync(f, 'utf8'));
    if (hit.length) errors.push(`provenance text in ${path.relative(unitDir, f)}: ${hit.join(', ')}`);
  }
  if (overlapRun(md, kbTexts)) warnings.push('lesson.md shares a run of 25 or more words with a knowledge-base file');
  return { errors, warnings, notices };
}
