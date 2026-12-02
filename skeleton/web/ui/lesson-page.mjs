// Mounts the practice window on a lesson page: loads sim.json, restores saved work, re-runs the checks on every change.
import { h, clear } from './dom.mjs';
import { buildWindow } from './shell.mjs';
import { Vfs } from '../vfs.mjs';
import { runChecks } from '../checks.mjs';
import { validateSimPack } from '../pack.mjs';
import { createProgress } from '../progress.mjs';

const strip = (s) => String(s || '').replace(/^Pip:\s*/, '');

async function mount(root) {
  const { sim: url, app: appName, unit } = root.dataset;
  let sim;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    sim = await res.json();
  } catch (e) {
    root.replaceChildren(h('p', { class: 'kw-error' }, location.protocol === 'file:'
      ? 'This page needs a web server to load the practice window. Open the published site, or serve the docs folder with any static server.'
      : `Could not load the practice window (${e.message}).`));
    return;
  }
  const bad = validateSimPack(sim);
  if (bad.length) { root.replaceChildren(h('p', { class: 'kw-error' }, `The practice file is not valid: ${bad[0]}`)); return; }

  let storage = null;
  try { storage = window.localStorage; } catch { /* storage blocked: progress is kept for this visit only */ }
  const progress = createProgress(storage || { getItem() { throw new Error('no storage'); }, setItem() { throw new Error('no storage'); }, removeItem() { throw new Error('no storage'); } });
  const voice = sim.voice || {};

  let vfs, homeBase, state, win;
  const fresh = () => { vfs = new Vfs({ files: sim.files, home: sim.home, homeWritable: sim.homeWritable === true }); homeBase = vfs.snapshot(); state = { open: [...sim.open], active: sim.open[0] || null, chat: [], view: 'explorer', mode: '', session: {}, snap: null, done: false }; };
  const saved = progress.load(appName, unit);
  fresh();
  if (saved && saved.vfs) {
    try { vfs = Vfs.fromJSON(saved.vfs); homeBase = new Vfs({ files: sim.files, home: sim.home }).snapshot(); state = { ...state, ...saved.state, done: saved.done === true }; } catch { fresh(); }
  }

  const bubble = h('p', { class: 'pip-say', role: 'status', 'aria-live': 'polite' });
  const list = h('ul', { class: 'kw-checks', 'aria-label': 'Checks' });
  const doneBadge = h('p', { class: 'kw-done', hidden: true }, 'Lesson practice complete.');

  function evaluate() {
    const { rows, ok } = runChecks(vfs, sim.checks, { homeBase });
    clear(list);
    for (const r of rows) list.append(h('li', { class: r.pass ? 'pass' : 'fail' }, h('span', { class: 'kw-mark' }, r.pass ? 'Passed: ' : r.required ? 'Not yet: ' : 'Advice, not yet: '), r.say));
    const first = rows.find((r) => !r.pass && r.required);
    const touched = state.chat.length > 0 || vfs.list().some((p) => !(p in sim.files)) || vfs.list().some((p) => sim.files[p] !== undefined && vfs.read(p) !== sim.files[p]);
    if (ok) { bubble.textContent = `Pip: ${strip(voice.pass) || 'Every required check passed.'}`; state.done = true; }
    else if (!touched) bubble.textContent = `Pip: ${strip(voice.start) || 'Start with the first task.'} First: ${first.hint}`;
    else bubble.textContent = `Pip: Not yet. ${first.hint}`;
    bubble.className = `pip-say${ok ? ' pass' : ''}`;
    doneBadge.hidden = !state.done;
    return ok;
  }
  const persist = () => progress.save(appName, unit, { vfs: vfs.toJSON(), state: { open: state.open, active: state.active, chat: state.chat, view: state.view, mode: state.mode, session: state.session, snap: state.snap }, done: state.done });
  const appApi = {
    get sim() { return sim; }, get vfs() { return vfs; }, get state() { return state; }, get homeBase() { return homeBase; },
    changed() { evaluate(); persist(); },
    reset() { progress.reset(appName, unit); fresh(); build(); },
  };
  function build() {
    win = buildWindow(appApi);
    root.replaceChildren(win.el,
      h('div', { class: 'kw-help' },
        h('h3', {}, 'Your tasks'), h('ol', { class: 'kw-tasks' }, sim.tasks.map((t) => h('li', {}, t.text))),
        h('h3', {}, 'Checks'), doneBadge, bubble, list));
    evaluate();
  }
  build();
}

for (const el of document.querySelectorAll('[data-sim]')) mount(el);
