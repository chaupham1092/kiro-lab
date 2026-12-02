// The practice window: activity bar, side view, tabbed editor, chat. Drawn like an IDE; uses no Kiro logo or artwork.
// app = { sim, vfs, state: { open, active, chat, view }, changed(), banner }. The window never touches storage itself.
import { h, clear } from './dom.mjs';
import { steeringPanel, PANEL_VIEWS } from './panels.mjs';
import { reply, saveTarget, BANNER } from '../chat.mjs';
import { HOME_ROOT, normalizePath } from '../vfs.mjs';

export function buildWindow(app) {
  const { sim, vfs, state } = app;
  const side = h('aside', { class: 'kw-side', 'aria-label': 'Side bar' });
  const tabs = h('div', { class: 'kw-tabs', role: 'tablist', 'aria-label': 'Open files' });
  const editorBox = h('div', { class: 'kw-editor' });
  const log = h('div', { class: 'kw-log', role: 'log', 'aria-live': 'polite', 'aria-label': 'Chat messages', tabindex: '0' });
  const msg = h('p', { class: 'kw-msg', role: 'status' });
  const note = (t) => { msg.textContent = t; };

  const views = sim.panels.map((p) => ({ id: p, ...PANEL_VIEWS[p] }));
  const act = h('nav', { class: 'kw-act', 'aria-label': 'Activity bar' }, views.map((v) =>
    h('button', { type: 'button', class: 'kw-actbtn', 'data-view': v.id, 'aria-label': `${v.label} view`, 'aria-pressed': String(state.view === v.id), title: v.label,
      onclick: () => { state.view = v.id; renderSide(); renderAct(); } }, h('span', { 'aria-hidden': 'true' }, v.icon), h('span', { class: 'kw-actlabel' }, v.label))));
  function renderAct() { act.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === state.view))); }

  function treeList(node, depth) {
    return h('ul', { class: 'kw-tree', role: depth ? 'group' : 'tree' }, node.children.map((c) => c.dir
      ? h('li', { role: 'treeitem', 'aria-expanded': 'true' }, h('span', { class: 'kw-folder' }, c.name), treeList(c, depth + 1))
      : h('li', { role: 'treeitem' }, h('button', { type: 'button', class: 'kw-file', 'aria-current': state.active === c.path ? 'true' : 'false', onclick: () => openFile(c.path) }, c.name))));
  }
  function renderSide() {
    clear(side);
    if (state.view === 'steering') { side.append(steeringPanel(vfs)); return; }
    const path = h('input', { type: 'text', id: 'kw-newpath', class: 'kw-input', placeholder: '.kiro/steering/name.md', autocomplete: 'off', spellcheck: false });
    const add = () => {
      try { const p = normalizePath(path.value); if (p.startsWith(HOME_ROOT)) throw new Error('the practice Kiro home is read-only'); if (vfs.exists(p)) throw new Error(`${p} already exists`); vfs.write(p, ''); path.value = ''; note(`Created ${p}.`); openFile(p); app.changed(); } catch (e) { note(`Cannot create that file: ${e.message}.`); path.focus(); }
    };
    path.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    const home = vfs.tree(HOME_ROOT);
    side.append(h('div', { class: 'kw-panel' },
      h('h3', {}, 'Explorer'),
      treeList(vfs.tree(), 0),
      h('label', { for: 'kw-newpath', class: 'kw-hint' }, 'New file path'),
      h('div', { class: 'kw-row' }, path, h('button', { type: 'button', class: 'kw-btn', onclick: add }, 'New file')),
      home.children.length ? h('div', {}, h('h3', {}, 'Kiro home (practice copy, read-only)'), treeList(Object.assign(home, { children: home.children }), 0)) : null));
  }

  function openFile(p) {
    if (!state.open.includes(p)) state.open.push(p);
    state.active = p; state.view = state.view === 'steering' ? 'steering' : 'explorer';
    renderTabs(); renderEditor(); renderSide(); app.changed({ quiet: true });
  }
  function closeFile(p) {
    state.open = state.open.filter((x) => x !== p);
    if (state.active === p) state.active = state.open[state.open.length - 1] || null;
    renderTabs(); renderEditor(); renderSide(); app.changed({ quiet: true });
  }
  function renderTabs() {
    clear(tabs);
    state.open = state.open.filter((p) => vfs.exists(p));
    if (state.active && !state.open.includes(state.active)) state.active = state.open[0] || null;
    for (const p of state.open) {
      const sel = p === state.active;
      tabs.append(h('span', { class: `kw-tab${sel ? ' kw-sel' : ''}` },
        h('button', { type: 'button', role: 'tab', 'aria-selected': String(sel), class: 'kw-tabbtn', onclick: () => { state.active = p; renderTabs(); renderEditor(); } }, p.split('/').pop(), p.startsWith(HOME_ROOT) ? ' (read-only)' : ''),
        h('button', { type: 'button', class: 'kw-x', 'aria-label': `Close ${p}`, onclick: () => closeFile(p) }, '\u00d7')));
    }
  }
  function renderEditor() {
    clear(editorBox);
    const p = state.active;
    if (!p || !vfs.exists(p)) { editorBox.append(h('p', { class: 'kw-empty' }, 'No file open. Pick one in the explorer.')); return; }
    const ro = p.startsWith(HOME_ROOT) && !vfs.homeWritable;
    const ta = h('textarea', { class: 'kw-ta', 'aria-label': `Editor: ${p}`, spellcheck: false, readOnly: ro, value: vfs.read(p), wrap: 'off' });
    ta.addEventListener('input', () => { vfs.write(p, ta.value); app.changed(); renderSide(); });
    editorBox.append(h('div', { class: 'kw-path' }, p, ro ? ' (read-only)' : ''), ta,
      ro ? null : h('button', { type: 'button', class: 'kw-btn kw-danger', onclick: () => { vfs.remove(p); closeFile(p); note(`Deleted ${p}.`); app.changed(); } }, 'Delete this file'));
  }

  const input = h('textarea', { class: 'kw-chatin', id: 'kw-chatin', rows: 2, 'aria-label': 'Message to the practice chat', placeholder: 'Ask something. Use #name to include a manual steering file.' });
  function send() {
    const prompt = input.value.trim();
    if (!prompt) { note('Type a message first.'); return; }
    const r = reply(vfs, prompt, sim.chat || {});
    state.chat.push({ prompt, text: r.text, notes: r.notes, target: saveTarget(sim.chat || {}, r) });
    input.value = ''; renderLog(true); app.changed();
  }
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  function renderLog(scroll) {
    clear(log);
    if (!state.chat.length) log.append(h('p', { class: 'kw-empty' }, 'No messages yet.'));
    state.chat.forEach((m) => {
      log.append(h('div', { class: 'kw-msgbox' },
        h('p', { class: 'kw-you' }, h('strong', {}, 'You: '), m.prompt),
        h('p', { class: 'kw-bot' }, h('strong', {}, 'Kiro (practice): '), h('span', { class: 'kw-reply' }, m.text)),
        h('details', { class: 'kw-recv' }, h('summary', {}, 'What Kiro received'), h('ul', {}, m.notes.map((n) => h('li', {}, n)))),
        m.target ? h('button', { type: 'button', class: 'kw-btn', onclick: () => { vfs.write(m.target, m.text + '\n'); note(`Saved the reply to ${m.target}.`); renderSide(); if (state.open.includes(m.target)) renderEditor(); app.changed(); } }, `Save reply to ${m.target}`) : null));
    });
    if (scroll) log.scrollTop = log.scrollHeight;
  }

  const el = h('section', { class: 'kw', 'aria-label': 'Practice window: a simulated Kiro editor' },
    h('div', { class: 'kw-title' }, h('strong', {}, 'Practice simulator'), h('span', {}, ' Not the real Kiro. Nothing here leaves this page.'),
      h('button', { type: 'button', class: 'kw-btn kw-reset', onclick: () => app.reset() }, 'Reset this exercise')),
    h('div', { class: 'kw-body' }, act, side,
      h('div', { class: 'kw-main' }, tabs, editorBox),
      h('div', { class: 'kw-chat' }, h('h3', {}, 'Chat'), h('p', { class: 'kw-banner' }, BANNER), log, input, h('button', { type: 'button', class: 'kw-btn kw-send', onclick: send }, 'Send'))),
    msg);

  function refresh() { renderAct(); renderSide(); renderTabs(); renderEditor(); renderLog(false); }
  refresh();
  return { el, refresh, renderSide };
}
