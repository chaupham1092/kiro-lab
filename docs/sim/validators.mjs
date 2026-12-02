// Pure validators shared by the command-line checks and the browser simulator. No Node or DOM imports.
// The 16 trigger names in the IDE's code enum [VERIFIED-bundle, KB 07 section 3].
export const TRIGGERS = ['SessionStart', 'SessionEnd', 'Stop', 'SubagentStop', 'PreToolUse', 'PermissionRequest', 'PostToolUse', 'PreTaskExec',
  'PostTaskExec', 'PreCompact', 'PostCompact', 'UserPromptSubmit', 'PostFileCreate', 'PostFileSave', 'PostFileDelete', 'Manual'];


// RFC 6901: '' is the whole document; otherwise '/a/b' with ~1 for '/' and ~0 for '~'.
export function pointerGet(doc, pointer) {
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

export function hookProblems(doc) {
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

export function taskProblems(text) {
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
// Counts checkbox tasks in a tasks.md, ignoring code fences and the dependency graph: { top, optional, total }.
export function countTasks(text) {
  const at = text.search(/^## Task Dependency Graph\s*$/m);
  const body = at === -1 ? text : text.slice(0, at);
  let fence = false, top = 0, optional = 0, total = 0;
  for (const line of body.split(/\r?\n/)) {
    if (/^```/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const m = /^(\s*)- \[[ x\-~]\](\*?)/.exec(line);
    if (!m) continue;
    total++;
    if (m[1].length === 0) top++;
    if (m[2]) optional++;
  }
  return { top, optional, total };
}
