// Closed set of check types and validators for lesson.json and pack.json. Errors name the field.
export const CHECK_TYPES = ['file-exists', 'file-absent', 'file-matches', 'front-matter', 'global-absent', 'snapshot-clean',
  'json-valid', 'json-equals', 'hook-schema', 'tasks-format'];
const PATH_TYPES = ['file-exists', 'file-absent', 'file-matches', 'front-matter', 'json-valid', 'json-equals', 'hook-schema', 'tasks-format'];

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
    if (PATH_TYPES.includes(c.type)) need(typeof c.path === 'string' && c.path.length > 0, `checks[${i}].path missing`);
    if (c.type === 'json-equals') need(typeof c.pointer === 'string' && 'value' in c, `checks[${i}] needs pointer and value`);
    if (c.pattern !== undefined) need(typeof c.pattern === 'string' && c.pattern.length <= 200, `checks[${i}].pattern too long or not text`);
  }
  for (const [i, g] of (l.ledger || []).entries()) {
    need(g.undo && g.verifiedBy, `ledger[${i}] needs undo and verifiedBy`);
    need(g.verifiedBy === 'manual' || ids.has(g.verifiedBy), `ledger[${i}].verifiedBy must be a check id or "manual"`);
  }
  return errs;
}

export function validatePack(pack) {
  const errs = [];
  const need = (cond, msg) => { if (!cond) errs.push(msg); };
  need(pack && pack.format === 1, 'format must be 1');
  need(/^[a-z0-9-]+$/.test((pack && pack.name) || ''), 'name must be lowercase words');
  need(typeof (pack && pack.title) === 'string' && pack.title.length > 0, 'title missing');
  need(Array.isArray(pack && pack.units), 'units must be a list');
  for (const [i, u] of ((pack && pack.units) || []).entries()) {
    need(/^\d{2}-[a-z0-9-]{1,60}$/.test(u.id || ''), `units[${i}].id must look like 02-name`);
    need(['built', 'planned'].includes(u.status), `units[${i}].status must be built or planned`);
  }
  return errs;
}
