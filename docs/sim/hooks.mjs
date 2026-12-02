// Reads the simulated .kiro/hooks files and says which hooks would run for an event. Nothing is executed.
// Trigger names are the 16 in the IDE's code (KB 07 section 3). A name that is not in the list is skipped by Kiro with a log warning (read in the shipped code, not watched in a running window).
import { TRIGGERS } from './validators.mjs';
export { TRIGGERS };
export const HOOKS_DIR = '.kiro/hooks';
export const FILE_EVENTS = ['PostFileCreate', 'PostFileSave', 'PostFileDelete'];
export function hookFiles(vfs) {
  return vfs.list(HOOKS_DIR).filter((p) => p.endsWith('.json') && !p.slice(HOOKS_DIR.length + 1).includes('/')).map((path) => {
    let doc;
    try { doc = JSON.parse(vfs.read(path).replace(/^\uFEFF/, '')); } catch (e) { return { path, error: `not valid JSON: ${e.message}`, hooks: [] }; }
    if (!doc || !Array.isArray(doc.hooks)) return { path, error: 'no hooks list', hooks: [] };
    const hooks = doc.hooks.map((h, index) => ({
      index, name: String((h && h.name) || `hook ${index + 1}`), trigger: h && h.trigger, matcher: h && h.matcher,
      type: h && h.action && h.action.type, command: h && h.action && h.action.type === 'command' ? h.action.command : undefined,
      enabled: !(h && h.enabled === false), known: !!h && TRIGGERS.includes(h.trigger),
    }));
    return { path, error: null, hooks };
  });
}
// { runs: [{ path, name, command, type }], notes: [text] } for one event. For file events, "file" is tested against each matcher.
export function fire(vfs, event, { file } = {}) {
  const runs = [], notes = [];
  for (const f of hookFiles(vfs)) {
    if (f.error) { notes.push(`${f.path}: ${f.error}. No hook from this file runs.`); continue; }
    for (const h of f.hooks) {
      if (!h.known) {
        if (event === 'UserPromptSubmit') notes.push(`${h.name} (${f.path}): the trigger "${h.trigger}" is not one of the 16 names Kiro knows. In the code shipped with IDE 1.5.49 Kiro skips such a hook and writes a warning to its log. That was read in the code, not watched in a running window.`);
        continue;
      }
      if (h.trigger !== event || !h.enabled) continue;
      if (FILE_EVENTS.includes(event) && h.matcher) {
        let re;
        try { re = new RegExp(h.matcher); } catch { notes.push(`${h.name}: the matcher is not a valid regular expression, so the hook is skipped.`); continue; }
        if (!re.test(file || '')) { notes.push(`${h.name}: the matcher does not match ${file}, so it did not run.`); continue; }
      }
      runs.push({ path: f.path, name: h.name, type: h.type, command: h.command });
    }
  }
  return { runs, notes };
}
export function setEnabled(vfs, path, index, enabled) {
  const doc = JSON.parse(vfs.read(path).replace(/^\uFEFF/, ''));
  if (!doc.hooks || !doc.hooks[index]) throw new Error('no such hook');
  doc.hooks[index].enabled = enabled;
  vfs.write(path, `${JSON.stringify(doc, null, 2)}\n`);
}
