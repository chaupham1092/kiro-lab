// Kiro panels shown in the side bar. Each returns an element built from the current simulated files.
import { h } from './dom.mjs';
import { steeringFiles } from '../chat.mjs';
import { hookFiles } from '../hooks.mjs';
import { taskProblems, countTasks } from '../validators.mjs';
import { HOME_ROOT } from '../vfs.mjs';
import { formatDiff, restorePlan } from '../actions.mjs';
const MODE_TEXT = { always: 'always', manual: 'manual', unread: 'not applied', other: 'not simulated' };
export function steeringPanel(vfs) {
  const files = steeringFiles(vfs);
  const globals = vfs.list(`${HOME_ROOT}/steering`).length;
  return h('div', { class: 'kw-panel' },
    h('h3', {}, 'Steering'),
    h('p', { class: 'kw-hint' }, 'Project steering files in .kiro/steering and how each one applies.'),
    files.length
      ? h('ul', { class: 'kw-list' }, files.map((f) => h('li', {}, h('span', { class: 'kw-name' }, `${f.name}.md`), ' ', h('span', { class: `kw-badge kw-${f.mode}` }, MODE_TEXT[f.mode]))))
      : h('p', { class: 'kw-empty' }, 'No steering files yet.'),
    h('p', { class: 'kw-hint' }, `Global steering (read-only here): ${globals} file${globals === 1 ? '' : 's'}.`));
}
// ctx.toggle(path, index, enabled) edits the file; ctx.open(path) opens it in the editor.
export function hooksPanel(vfs, ctx) {
  const files = hookFiles(vfs);
  return h('div', { class: 'kw-panel' },
    h('h3', {}, 'Agent hooks'),
    h('p', { class: 'kw-hint' }, 'Hooks found in .kiro/hooks. The practice never runs a command; it shows which hook would run.'),
    files.length ? files.map((f) => h('div', { class: 'kw-hookfile' },
      h('button', { type: 'button', class: 'kw-file', onclick: () => ctx.open(f.path) }, f.path.split('/').pop()),
      f.error ? h('p', { class: 'kw-empty' }, `Cannot read it: ${f.error}.`) : h('ul', { class: 'kw-list' }, f.hooks.map((k) => h('li', {},
        h('span', { class: 'kw-name' }, k.name), ' ',
        h('span', { class: `kw-badge ${k.known ? 'kw-always' : 'kw-other'}` }, k.known ? k.trigger : `${k.trigger || '(none)'}: not a known name`), ' ',
        h('button', { type: 'button', class: 'kw-btn kw-small', 'aria-pressed': String(k.enabled), 'aria-label': `${k.enabled ? 'Disable' : 'Enable'} hook ${k.name}`, onclick: () => ctx.toggle(f.path, k.index, !k.enabled) }, k.enabled ? 'On' : 'Off')))))) : h('p', { class: 'kw-empty' }, 'No hook files yet.'));
}
export function specsPanel(vfs, ctx) {
  const names = [...new Set(vfs.list('.kiro/specs').map((p) => p.split('/')[2]))];
  return h('div', { class: 'kw-panel' },
    h('h3', {}, 'Specs'),
    h('p', { class: 'kw-hint' }, 'Spec folders under .kiro/specs. Whether the real Specs panel lists a folder made by hand has not been tested; this list is the practice window only.'),
    names.length ? h('ul', { class: 'kw-list' }, names.map((n) => {
      const have = ['requirements', 'design', 'tasks'].map((f) => [f, vfs.exists(`.kiro/specs/${n}/${f}.md`)]);
      const tp = `.kiro/specs/${n}/tasks.md`;
      let status = 'no tasks.md yet';
      if (vfs.exists(tp)) {
        const bad = taskProblems(vfs.read(tp));
        const c = countTasks(vfs.read(tp));
        status = bad.length ? `no task list recognised: ${bad[0]}` : `${c.top} tasks recognised (${c.optional} optional)`;
      }
      return h('li', {}, h('span', { class: 'kw-name' }, n), h('div', { class: 'kw-hint' }, have.map(([f, ok]) => `${f}.md ${ok ? 'yes' : 'missing'}`).join(', ')), h('div', { class: 'kw-hint', role: 'status' }, status));
    })) : h('p', { class: 'kw-empty' }, 'No specs yet.'));
}
// ctx: { snap (object|null), baseline (object), takeSnapshot(), restore(path), save(path, text), saveTo: [paths] }
export function footprintPanel(vfs, ctx) {
  const ref = ctx.snap || ctx.baseline;
  const d = vfs.diff(ref);
  const plan = restorePlan(d);
  const files = vfs.list(HOME_ROOT);
  const rel = (p) => p.replace(`${HOME_ROOT}/`, '');
  return h('div', { class: 'kw-panel' },
    h('h3', {}, 'Footprint'),
    h('p', { class: 'kw-hint' }, 'The practice copy of your Kiro home, outside any project. Nothing here is your real folder.'),
    files.length ? h('ul', { class: 'kw-list' }, files.map((p) => h('li', {}, h('button', { type: 'button', class: 'kw-file', onclick: () => ctx.open(p) }, rel(p))))) : h('p', { class: 'kw-empty' }, 'The practice home is empty.'),
    h('p', { class: 'kw-hint' }, ctx.snap ? 'Comparing with your snapshot.' : 'No snapshot yet. Comparing with how the practice started.'),
    h('button', { type: 'button', class: 'kw-btn', onclick: ctx.takeSnapshot }, 'Take snapshot'),
    h('pre', { class: 'kw-diff', tabindex: '0', 'aria-label': 'Footprint diff' }, formatDiff(d)),
    plan.length ? h('div', {}, h('h3', {}, 'Restore, dry run'), h('ul', { class: 'kw-list' }, plan.map((r) => h('li', {}, `${r.action}: ${rel(r.path)} (${r.why})`,
      r.action === 'would delete' ? [' ', h('button', { type: 'button', class: 'kw-btn kw-small', onclick: () => ctx.restore(r.path) }, `Delete ${rel(r.path)}`)] : null)))) : null,
    (ctx.saveTo || []).length ? h('div', {}, h('h3', {}, 'Keep as evidence'), (ctx.saveTo || []).map((t) => h('button', { type: 'button', class: 'kw-btn kw-block', onclick: () => ctx.save(t, formatDiff(d)) }, `Save this diff to ${t}`))) : null);
}
export const PANEL_VIEWS = {
  explorer: { label: 'Files', icon: 'F' }, steering: { label: 'Steering', icon: 'S' }, hooks: { label: 'Hooks', icon: 'H' },
  specs: { label: 'Specs', icon: 'P' }, footprint: { label: 'Footprint', icon: 'T' },
};
