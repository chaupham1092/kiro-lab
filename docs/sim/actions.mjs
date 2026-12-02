// Practice actions shared by the units: file edits with review and undo, saved permission rules, and the footprint diff of the fake Kiro home. Pure; no DOM.
import { HOME_ROOT } from './vfs.mjs';
export const PRACTICE_HASH = 'a1b2c3d4';
export const MODES = [{ id: 'supervised', label: 'Supervised' }, { id: 'accept', label: 'Accept file changes' }];
// What happens to an edit the chat proposes: apply it now, wait for Accept or Reject, or ask for a mode first.
export function reviewFlow(modesEnabled, mode) {
  if (!modesEnabled) return 'apply';
  if (mode === 'supervised') return 'pending';
  if (mode === 'accept') return 'apply';
  return 'choose-mode';
}
export function applyEdit(vfs, edit) {
  const created = !vfs.exists(edit.path);
  const before = created ? null : vfs.read(edit.path);
  vfs.write(edit.path, edit.content);
  return { path: edit.path, before, after: edit.content, created };
}
export function undoEdit(vfs, rec) {
  if (rec.before === null) vfs.remove(rec.path); else vfs.write(rec.path, rec.before);
}
const RULE_FILES = { all: 'settings/permissions.yaml', workspace: `workspace-roots/${PRACTICE_HASH}/permissions.yaml` };
const ruleFile = (scope) => `${HOME_ROOT}/${RULE_FILES[scope]}`;
const shown = (p) => p.replace(`${HOME_ROOT}/`, '~/.kiro/');
// Applies one answer to a command prompt. choice: allow, deny, always-allow, always-deny. scope: all, workspace, session.
// Returns { saved: [paths written in the practice home], session: 'allow'|'deny'|null, note }.
export function answerPrompt(vfs, { choice, scope, command }) {
  if (choice === 'allow' || choice === 'deny') return { saved: [], session: null, note: `${choice === 'allow' ? 'Allow' : 'Deny'} applies once. Nothing is saved.` };
  const verb = choice === 'always-allow' ? 'allow' : 'deny';
  if (scope === 'session') return { saved: [], session: verb, note: 'This session only: remembered while the chat lasts, not saved to any file.' };
  const file = ruleFile(scope);
  if (!vfs.homeWritable) return { saved: [], session: null, note: `In real Kiro this rule would be saved in ${shown(file)}, outside your project. This practice home is read-only, so nothing was saved.` };
  const old = vfs.exists(file) ? vfs.read(file) : '# practice copy of a saved rule (the real file layout is not shown here)\n';
  vfs.write(file, `${old}${verb}: ${command}\n`);
  return { saved: [file], session: null, note: `Saved a rule in ${shown(file)}. It lives outside the project, so it would outlive it.` };
}
// 'allow', 'deny' or null: a saved rule in the practice home or a session answer decides before any prompt.
export function ruleFor(vfs, session, command) {
  const found = [];
  for (const scope of ['all', 'workspace']) {
    const f = ruleFile(scope);
    if (!vfs.exists(f)) continue;
    for (const line of vfs.read(f).split('\n')) { const m = /^(allow|deny): (.*)$/.exec(line); if (m && m[2] === command) found.push(m[1]); }
  }
  const s = (session || {})[command];
  if (s) found.push(s);
  return found.includes('deny') ? 'deny' : found.includes('allow') ? 'allow' : null;
}
const rel = (p) => p.replace(`${HOME_ROOT}/`, '');
// The footprint in the same shape the command-line diff printed, so a saved copy can be checked by pattern.
export function formatDiff(d) {
  const part = (name, list) => `${name}: ${list.length}${list.map((p) => `\n  ${rel(p)}`).join('')}`;
  return `${part('added', d.added)}\n${part('changed', d.changed)}\n${part('removed', d.removed)}\n`;
}
// Dry run: only an added path can be deleted, because no copy of an old file is kept.
export function restorePlan(d) {
  return [
    ...d.added.map((p) => ({ path: p, action: 'would delete', why: 'added since the snapshot' })),
    ...d.changed.map((p) => ({ path: p, action: 'blocked', why: 'changed; no backup is kept, so undo it by hand' })),
    ...d.removed.map((p) => ({ path: p, action: 'blocked', why: 'removed; no backup is kept, so recreate it by hand' })),
  ];
}
export function restoreOne(vfs, snap, path) {
  const d = vfs.diff(snap);
  if (!d.added.includes(path)) return { ok: false, note: `${rel(path)} was not added since the snapshot, so it cannot be deleted here.` };
  vfs.remove(path);
  return { ok: true, note: `Deleted ${rel(path)}.` };
}
