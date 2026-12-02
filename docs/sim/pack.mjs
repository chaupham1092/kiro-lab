// Validates a unit's sim.json. Returns a list of plain-text problems; empty means valid. Pure.
import { CHECK_TYPES, PATH_TYPES } from './checks.mjs';
import { normalizePath } from './vfs.mjs';

export const PANELS = ['explorer', 'steering', 'hooks', 'specs', 'footprint'];

export function validateSimPack(sim) {
  const errs = [];
  const need = (cond, msg) => { if (!cond) errs.push(msg); };
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  if (!isObj(sim)) return ['sim.json must be an object'];
  need(sim.format === 1, 'format must be 1');
  need(Array.isArray(sim.panels) && sim.panels.length > 0 && sim.panels.every((p) => PANELS.includes(p)), `panels must be a non-empty list from: ${PANELS.join(', ')}`);
  for (const key of ['files', 'home']) {
    if (sim[key] === undefined && key === 'home') continue;
    need(isObj(sim[key]), `${key} must be an object of path to text`);
    for (const [p, t] of Object.entries(isObj(sim[key]) ? sim[key] : {})) {
      need(typeof t === 'string', `${key}["${p}"] must be text`);
      try { normalizePath(p); } catch (e) { errs.push(`${key}["${p}"]: ${e.message}`); }
    }
  }
  if (sim.homeWritable !== undefined) need(typeof sim.homeWritable === 'boolean', 'homeWritable must be true or false');
  if (sim.footprint !== undefined) need(isObj(sim.footprint) && Array.isArray(sim.footprint.saveTo) && sim.footprint.saveTo.every((s) => typeof s === 'string'), 'footprint must be { saveTo: [paths] }');
  need(Array.isArray(sim.open) && sim.open.every((p) => isObj(sim.files) && p in sim.files), 'open must list files that exist in files');
  need(Array.isArray(sim.tasks) && sim.tasks.length > 0 && sim.tasks.every((t) => t && typeof t.id === 'string' && typeof t.text === 'string'), 'tasks must be a non-empty list of { id, text }');
  need(Array.isArray(sim.checks) && sim.checks.length > 0, 'checks must be a non-empty list');
  const ids = new Set();
  (sim.checks || []).forEach((c, i) => {
    const at = `checks[${i}]`;
    need(c && typeof c.id === 'string' && !ids.has(c.id), `${at}.id missing or duplicate`);
    ids.add(c && c.id);
    need(c && CHECK_TYPES.includes(c.type), `${at}.type "${c && c.type}" is not one of: ${CHECK_TYPES.join(', ')}`);
    need(c && typeof c.say === 'string' && c.say, `${at}.say missing`);
    need(c && typeof c.hint === 'string' && c.hint, `${at}.hint missing (Pip needs a hint for every check)`);
    if (c && PATH_TYPES.includes(c.type)) need(typeof c.path === 'string' && c.path, `${at}.path missing`);
    if (c && c.type === 'json-equals') need(typeof c.pointer === 'string' && 'value' in c, `${at} needs pointer and value`);
    if (c && c.pattern !== undefined) {
      try { new RegExp(c.pattern, c.flags || ''); } catch (e) { errs.push(`${at}.pattern is not a valid regular expression: ${e.message}`); }
      need(typeof c.pattern === 'string' && c.pattern.length <= 200, `${at}.pattern too long or not text`);
    }
    if (c && c.type === 'file-matches') need(typeof c.pattern === 'string', `${at}.pattern missing`);
  });
  if (sim.chat !== undefined) {
    const ch = sim.chat;
    need(isObj(ch), 'chat must be an object');
    if (isObj(ch)) {
      if (ch.markers !== undefined) { try { new RegExp(ch.markers); } catch (e) { errs.push(`chat.markers is not a valid regular expression: ${e.message}`); } }
      need(typeof ch.fallback === 'string' && ch.fallback, 'chat.fallback missing');
      need(Array.isArray(ch.rules), 'chat.rules must be a list');
      (ch.rules || []).forEach((r, i) => {
        need(r && typeof r.say === 'string' && typeof r.match === 'string', `chat.rules[${i}] needs match and say`);
        try { new RegExp(r && r.match, 'i'); } catch (e) { errs.push(`chat.rules[${i}].match is not a valid regular expression: ${e.message}`); }
      });
      if (ch.startMarkers !== undefined) { try { new RegExp(ch.startMarkers); } catch (e) { errs.push(`chat.startMarkers is not a valid regular expression: ${e.message}`); } }
      if (ch.modes !== undefined) need(typeof ch.modes === 'boolean', 'chat.modes must be true or false');
      if (ch.commandEffects !== undefined) need(isObj(ch.commandEffects) && Object.values(ch.commandEffects).every((f) => f && f.append && typeof f.append.path === 'string' && typeof f.append.text === 'string'), 'chat.commandEffects must map a command to { append: { path, text } }');
      (ch.rules || []).forEach((r, i) => {
        if (!r) return;
        if (r.edit !== undefined) need(isObj(r.edit) && typeof r.edit.path === 'string' && typeof r.edit.content === 'string', `chat.rules[${i}].edit needs path and content`);
        if (r.run !== undefined) need(isObj(r.run) && typeof r.run.command === 'string' && typeof r.run.output === 'string', `chat.rules[${i}].run needs command and output`);
        if (r.draft !== undefined) need(isObj(r.draft) && typeof r.draft.label === 'string' && isObj(r.draft.files) && Object.values(r.draft.files).every((t) => typeof t === 'string'), `chat.rules[${i}].draft needs label and files`);
      });
      if (ch.saveTo !== undefined) need(Array.isArray(ch.saveTo) && ch.saveTo.every((s) => s && typeof s.path === 'string'), 'chat.saveTo must be a list of { path, whenReferenced? }');
    }
  }
  return errs;
}
