// Browser-side checks on the simulated files. Same type names and field names as lesson.json, plus home-unchanged.
// Pure: running twice on the same files gives the same result, and nothing is written.
import { parseFrontMatter } from './frontmatter.mjs';
import { pointerGet, hookProblems, taskProblems } from './validators.mjs';

export const CHECK_TYPES = ['file-exists', 'file-absent', 'file-matches', 'front-matter', 'json-valid', 'json-equals', 'hook-schema', 'tasks-format', 'home-unchanged'];
export const PATH_TYPES = CHECK_TYPES.filter((t) => t !== 'home-unchanged');

function deepEqual(a, b) { return JSON.stringify(canon(a)) === JSON.stringify(canon(b)); }
function canon(v) {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])]));
  return v;
}

export function runCheck(c, vfs, ctx = {}) {
  let has = false;
  const text = () => vfs.read(c.path);
  const fail = (...saw) => ({ pass: false, saw });
  const ok = (...saw) => ({ pass: true, saw });
  try {
    if (c.path) has = vfs.exists(c.path);
    switch (c.type) {
      case 'file-exists': return has ? ok('file found') : fail('file not found');
      case 'file-absent': return has ? fail('file is present') : ok('file not present');
      case 'file-matches': {
        if (!has) return fail('file not found');
        const found = new RegExp(c.pattern, c.flags || '').test(text());
        return (c.negate ? !found : found) ? ok(`text ${found ? 'found' : 'not found'}`) : fail(`text ${found ? 'found' : 'not found'}`);
      }
      case 'front-matter': {
        if (!has) return fail('file not found');
        const fm = parseFrontMatter(text());
        if (!fm.ok) return fail('no front matter block found');
        const saw = [];
        if (c.startsAtByteZero !== false && !fm.startsAtByteZero) saw.push('something sits before the first ---');
        for (const [k, v] of Object.entries(c.equals || {})) if (fm.data[k] !== v) saw.push(`${k} is ${fm.data[k] === undefined ? 'missing' : JSON.stringify(fm.data[k])}`);
        return saw.length ? { pass: false, saw } : ok('front matter starts at the first byte and matches');
      }
      case 'json-valid': {
        if (!has) return fail('file not found');
        try { JSON.parse(text().replace(/^\uFEFF/, '')); } catch (e) { return fail(`not valid JSON: ${e.message}`); }
        return ok('valid JSON');
      }
      case 'json-equals': {
        if (!has) return fail('file not found');
        let doc;
        try { doc = JSON.parse(text().replace(/^\uFEFF/, '')); } catch (e) { return fail(`not valid JSON: ${e.message}`); }
        const r = pointerGet(doc, c.pointer);
        if (!r.found) return fail(`nothing at ${c.pointer}`);
        return deepEqual(r.value, c.value) ? ok(`${c.pointer || '(whole file)'} matches`) : fail(`${c.pointer || '(whole file)'} is ${JSON.stringify(r.value).slice(0, 80)}`);
      }
      case 'hook-schema': {
        if (!has) return fail('file not found');
        let doc;
        try { doc = JSON.parse(text().replace(/^\uFEFF/, '')); } catch (e) { return fail(`not valid JSON: ${e.message}`); }
        const bad = hookProblems(doc);
        return bad.length ? { pass: false, saw: bad } : ok(`${doc.hooks.length} hook(s) match the v1 schema`);
      }
      case 'tasks-format': {
        if (!has) return fail('file not found');
        const bad = taskProblems(text());
        return bad.length ? { pass: false, saw: bad } : ok('task list format is valid');
      }
      case 'home-unchanged': {
        if (!ctx.homeBase) return ok('no baseline, nothing to compare');
        const d = vfs.diff(ctx.homeBase);
        const n = d.added.length + d.removed.length + d.changed.length;
        return n ? fail(`${d.added.length} added, ${d.changed.length} changed, ${d.removed.length} removed`) : ok('the fake Kiro home is unchanged');
      }
      default: return fail(`unknown check type ${c.type}`);
    }
  } catch (e) {
    return fail(e.message);
  }
}

// Returns one row per check, in order, plus ok = every required check passes.
export function runChecks(vfs, checks, ctx = {}) {
  const rows = checks.map((c) => ({ id: c.id, required: c.required !== false, say: c.say, hint: c.hint, ...runCheck(c, vfs, ctx) }));
  return { rows, ok: rows.every((r) => !r.required || r.pass) };
}
