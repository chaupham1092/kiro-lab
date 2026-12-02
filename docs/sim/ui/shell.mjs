// The practice window: activity bar, side view, tabbed editor, chat. Drawn like an IDE; uses no Kiro logo or artwork.
// app = { sim, vfs, homeBase, state: { open, active, chat, view, mode, session, snap }, changed(), reset() }. The window never touches storage itself.
import { h, clear } from './dom.mjs';
import { steeringPanel, hooksPanel, specsPanel, footprintPanel, PANEL_VIEWS } from './panels.mjs';
import { reply, saveTarget, commandEffect, BANNER } from '../chat.mjs';
import { fire, setEnabled } from '../hooks.mjs';
import { hookProblems } from '../validators.mjs';
import { applyEdit, undoEdit, reviewFlow, answerPrompt, ruleFor, restoreOne, MODES } from '../actions.mjs';
import { HOME_ROOT, normalizePath } from '../vfs.mjs';
export function buildWindow(app) {
  const { sim, vfs, state } = app;
  const chat = sim.chat || {};
  const hooksOn = sim.panels.includes('hooks');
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
  const fp = {
    get snap() { return state.snap; }, get baseline() { return app.homeBase; }, saveTo: (sim.footprint && sim.footprint.saveTo) || [], open: (p) => openFile(p),
    takeSnapshot() { state.snap = vfs.snapshot(); note('Snapshot taken. The footprint now compares with this moment.'); renderSide(); app.changed(); },
    restore(p) { const r = restoreOne(vfs, state.snap || app.homeBase, p); note(r.note); renderTabs(); renderEditor(); renderSide(); app.changed(); },
    save(p, text) { vfs.write(p, text); note(`Saved the diff to ${p}.`); if (state.open.includes(p) && state.active === p) renderEditor(); renderSide(); app.changed(); },
  };
  const hookCtx = {
    open: (p) => openFile(p),
    toggle(p, i, on) { try { setEnabled(vfs, p, i, on); note(`Hook ${on ? 'enabled' : 'disabled'}.`); } catch (e) { note(`Cannot change that hook: ${e.message}.`); } renderEditor(); renderSide(); app.changed(); },
  };
  function renderSide() {
    clear(side);
    if (state.view === 'steering') { side.append(steeringPanel(vfs)); return; }
    if (state.view === 'hooks') { side.append(hooksPanel(vfs, hookCtx)); return; }
    if (state.view === 'specs') { side.append(specsPanel(vfs, {})); return; }
    if (state.view === 'footprint') { side.append(footprintPanel(vfs, fp)); return; }
    const path = h('input', { type: 'text', id: 'kw-newpath', class: 'kw-input', placeholder: '.kiro/steering/name.md', autocomplete: 'off', spellcheck: false });
    const add = () => {
      try {
        const p = normalizePath(path.value);
        if (p.startsWith(HOME_ROOT) && !vfs.homeWritable) throw new Error('the practice Kiro home is read-only');
        if (vfs.exists(p)) throw new Error(`${p} already exists`);
        vfs.write(p, ''); path.value = ''; note(`Created ${p}.`); openFile(p); app.changed();
      } catch (e) { note(`Cannot create that file: ${e.message}.`); path.focus(); }
    };
    path.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    const home = vfs.tree(HOME_ROOT);
    side.append(h('div', { class: 'kw-panel' },
      h('h3', {}, 'Explorer'),
      treeList(vfs.tree(), 0),
      h('label', { for: 'kw-newpath', class: 'kw-hint' }, 'New file path'),
      h('div', { class: 'kw-row' }, path, h('button', { type: 'button', class: 'kw-btn', onclick: add }, 'New file')),
      home.children.length ? h('div', {}, h('h3', {}, `Kiro home (practice copy${vfs.homeWritable ? '' : ', read-only'})`), treeList(home, 0)) : null));
  }
  function openFile(p) {
    if (!state.open.includes(p)) state.open.push(p);
    state.active = p; if (state.view !== 'steering' && state.view !== 'hooks' && state.view !== 'specs' && state.view !== 'footprint') state.view = 'explorer';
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
        h('button', { type: 'button', role: 'tab', 'aria-selected': String(sel), class: 'kw-tabbtn', onclick: () => { state.active = p; renderTabs(); renderEditor(); } }, p.split('/').pop(), p.startsWith(HOME_ROOT) && !vfs.homeWritable ? ' (read-only)' : ''),
        h('button', { type: 'button', class: 'kw-x', 'aria-label': `Close ${p}`, onclick: () => closeFile(p) }, '\u00d7')));
    }
  }
  // Live check under a .json file in the editor; hook files also get the hook format check.
  function lintLine(p, text) {
    if (!p.endsWith('.json')) return '';
    let doc;
    try { doc = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) { return `JSON problem: ${e.message}`; }
    if (!p.startsWith('.kiro/hooks/')) return 'Valid JSON.';
    const bad = hookProblems(doc);
    return bad.length ? `Valid JSON, but the hook format has problems: ${bad.join('; ')}` : 'Valid JSON and the hook format looks right.';
  }
  function renderEditor() {
    clear(editorBox);
    const p = state.active;
    if (!p || !vfs.exists(p)) { editorBox.append(h('p', { class: 'kw-empty' }, 'No file open. Pick one in the explorer.')); return; }
    const ro = p.startsWith(HOME_ROOT) && !vfs.homeWritable;
    const ta = h('textarea', { class: 'kw-ta', 'aria-label': `Editor: ${p}`, spellcheck: false, readOnly: ro, value: vfs.read(p), wrap: 'off' });
    const lint = h('p', { class: 'kw-lint', role: 'status' }, lintLine(p, vfs.read(p)));
    ta.addEventListener('input', () => { vfs.write(p, ta.value); lint.textContent = lintLine(p, ta.value); app.changed(); renderSide(); });
    editorBox.append(h('div', { class: 'kw-path' }, p, ro ? ' (read-only)' : ''), ta, p.endsWith('.json') ? lint : null,
      ro ? null : h('button', { type: 'button', class: 'kw-btn kw-danger', onclick: () => { vfs.remove(p); closeFile(p); note(`Deleted ${p}.`); app.changed(); } }, 'Delete this file'));
  }
  // Runs the hooks for one event and writes what they did into the message.
  function runHooks(m, event, file) {
    if (!hooksOn) return;
    const r = fire(vfs, event, { file });
    for (const run of r.runs) {
      m.hooks.push(`${event}: hook "${run.name}" would run${run.command ? `: ${run.command}` : ' an agent prompt'}. The practice does not run commands.`);
      if (run.command) { const w = commandEffect(vfs, chat, run.command, file); if (w) m.hooks.push(`Prepared effect for this lesson: a line was added to ${w}.`); }
    }
    for (const n of r.notes) m.hooks.push(n);
  }
  function applyNow(m, edit, auto) {
    const rec = applyEdit(vfs, edit);
    m.edit = { ...rec, status: 'applied', auto };
    if (rec.created) { runHooks(m, 'PostFileCreate', rec.path); runHooks(m, 'PostFileSave', rec.path); }
    else if (hooksOn) m.hooks.push(`Hooks for an edit to an existing file are not simulated: that case has not been watched in a running window (see the lesson).`);
  }
  const input = h('textarea', { class: 'kw-chatin', id: 'kw-chatin', rows: 2, 'aria-label': 'Message to the practice chat', placeholder: 'Ask something. Use #name to include a manual steering file.' });
  const modeSel = chat.modes ? h('select', { id: 'kw-mode', class: 'kw-input', 'aria-label': 'Permission mode', onchange: (e) => { state.mode = e.target.value; note(state.mode ? `Mode set to ${MODES.find((x) => x.id === state.mode).label}.` : ''); app.changed(); } },
    h('option', { value: '' }, 'Choose a mode'), MODES.map((x) => h('option', { value: x.id, selected: state.mode === x.id }, x.label))) : null;
  function send() {
    const prompt = input.value.trim();
    if (!prompt) { note('Type a message first.'); return; }
    const r = reply(vfs, prompt, chat);
    const m = { prompt, text: r.text, notes: r.notes, target: saveTarget(chat, r), edit: null, run: null, hooks: [], draft: r.draft, draftDone: false };
    state.chat.push(m);
    runHooks(m, 'UserPromptSubmit');
    if (r.edit) {
      const flow = reviewFlow(!!chat.modes, state.mode);
      if (flow === 'choose-mode') m.text += '\n(Pick a permission mode in the menu above the chat box, then ask again. The practice does not guess one for you.)';
      else if (flow === 'pending') m.edit = { path: r.edit.path, after: r.edit.content, status: 'pending', content: r.edit.content };
      else applyNow(m, r.edit, true);
    }
    if (r.run) {
      const rule = ruleFor(vfs, state.session, r.run.command);
      m.run = { command: r.run.command, output: r.run.output, status: rule === 'allow' ? 'allowed' : rule === 'deny' ? 'denied' : 'asking', note: rule ? `A saved rule decided, so there was no prompt (${rule}).` : '' };
    }
    if (!(m.run && m.run.status === 'asking') && !(m.edit && m.edit.status === 'pending')) runHooks(m, 'Stop');
    input.value = ''; renderLog(true); renderSide(); renderTabs(); renderEditor(); app.changed();
  }
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  const after = (text) => { if (text) note(text); renderLog(false); renderSide(); renderTabs(); renderEditor(); app.changed(); };
  function editBlock(m, latest) {
    const e = m.edit;
    if (!e) return null;
    if (e.status === 'pending') return h('div', { class: 'kw-review' }, h('p', {}, h('strong', {}, 'Review: '), `Kiro wants to write ${e.path}`), h('pre', { class: 'kw-diff', tabindex: '0', 'aria-label': `Proposed content of ${e.path}` }, e.content.split('\n').filter((l, i, a) => l !== '' || i < a.length - 1).map((l) => `+ ${l}`).join('\n')),
      h('button', { type: 'button', class: 'kw-btn', onclick: () => { applyNow(m, { path: e.path, content: e.content }, false); m.edit.status = 'accepted'; after(`Accepted. ${e.path} now has the change.`); } }, 'Accept'), ' ',
      h('button', { type: 'button', class: 'kw-btn kw-danger', onclick: () => { m.edit = { ...e, status: 'rejected' }; after(`Rejected. ${e.path} is as it was before this turn.`); } }, 'Reject'));
    if (e.status === 'applied' || e.status === 'accepted') return h('div', { class: 'kw-review' }, h('p', {}, `${e.created ? 'Created' : 'Changed'} ${e.path}${e.status === 'applied' ? ' (no review stop in this mode)' : ' (you accepted it)'}.`),
      e.status === 'applied' && latest ? h('button', { type: 'button', class: 'kw-btn', onclick: () => { undoEdit(vfs, e); m.edit = { ...e, status: 'reverted' }; after(`Reverted. ${e.path} is back to how it was before this turn; the conversation stays.`); } }, 'Revert') : null);
    return h('p', { class: 'kw-review' }, e.status === 'rejected' ? `You rejected the change to ${e.path}.` : `Reverted the change to ${e.path}.`);
  }
  function runBlock(m) {
    const r = m.run;
    if (!r) return null;
    if (r.status === 'allowed') return h('p', { class: 'kw-review' }, `Kiro ran: ${r.command}`, h('br'), r.output, r.note ? h('br') : null, r.note);
    if (r.status === 'denied') return h('p', { class: 'kw-review' }, `Kiro did not run: ${r.command}. ${r.note || 'You said no.'}`);
    const ask = (choice) => { if (choice === 'allow' || choice === 'deny') finish(choice); else { r.pending = choice; renderLog(false); } };
    const finish = (choice, scope) => {
      const a = answerPrompt(vfs, { choice, scope, command: r.command });
      if (a.session) state.session = { ...state.session, [r.command]: a.session };
      r.status = choice.endsWith('allow') ? 'allowed' : 'denied'; r.note = a.note; r.pending = null;
      after(a.note);
    };
    if (r.pending) {
      const picked = h('select', { class: 'kw-input', 'aria-label': 'How far should this rule reach' }, h('option', { value: '' }, 'Choose how far it reaches'),
        h('option', { value: 'all' }, 'All workspaces'), h('option', { value: 'workspace' }, 'This workspace'), h('option', { value: 'session' }, 'This session'));
      return h('div', { class: 'kw-review', role: 'group', 'aria-label': 'Permission prompt' }, h('p', {}, `${r.pending === 'always-allow' ? 'Always allow' : 'Always deny'}: ${r.command}`), picked,
        h('button', { type: 'button', class: 'kw-btn', onclick: () => { if (!picked.value) { note('Choose how far the rule reaches first.'); picked.focus(); return; } finish(r.pending, picked.value); } }, 'Confirm'));
    }
    return h('div', { class: 'kw-review', role: 'group', 'aria-label': 'Permission prompt' }, h('p', {}, h('strong', {}, 'Kiro asks to run: '), h('code', {}, r.command)),
      h('button', { type: 'button', class: 'kw-btn', onclick: () => ask('allow') }, 'Allow'), ' ',
      h('button', { type: 'button', class: 'kw-btn', onclick: () => ask('always-allow') }, 'Always allow'), ' ',
      h('button', { type: 'button', class: 'kw-btn kw-danger', onclick: () => ask('deny') }, 'Deny'), ' ',
      h('button', { type: 'button', class: 'kw-btn kw-danger', onclick: () => ask('always-deny') }, 'Always deny'),
      h('p', { class: 'kw-hint' }, 'Your real prompt may show fewer buttons. In one trial on IDE 1.5.49 there was no Always allow button.'));
  }
  function renderLog(scroll) {
    clear(log);
    if (!state.chat.length) log.append(h('p', { class: 'kw-empty' }, 'No messages yet.'));
    const lastEdit = [...state.chat].reverse().find((m) => m.edit);
    state.chat.forEach((m) => {
      log.append(h('div', { class: 'kw-msgbox' },
        h('p', { class: 'kw-you' }, h('strong', {}, 'You: '), m.prompt),
        h('p', { class: 'kw-bot' }, h('strong', {}, 'Kiro (practice): '), h('span', { class: 'kw-reply' }, m.text)),
        editBlock(m, m === lastEdit), runBlock(m),
        m.hooks && m.hooks.length ? h('details', { class: 'kw-recv', open: true }, h('summary', {}, 'Agent hooks output'), h('ul', {}, m.hooks.map((n) => h('li', {}, n)))) : null,
        m.draft ? h('button', { type: 'button', class: 'kw-btn', disabled: m.draftDone, onclick: () => { for (const [p, t] of Object.entries(m.draft.files)) if (!vfs.exists(p)) vfs.write(p, t); m.draftDone = true; after('Created the draft files. Open them and read them before you go on.'); } }, m.draftDone ? 'Draft files created' : m.draft.label) : null,
        m.notes && m.notes.length ? h('details', { class: 'kw-recv' }, h('summary', {}, 'What Kiro received'), h('ul', {}, m.notes.map((n) => h('li', {}, n)))) : null,
        m.target ? h('button', { type: 'button', class: 'kw-btn', onclick: () => { vfs.write(m.target, m.text + '\n'); note(`Saved the reply to ${m.target}.`); renderSide(); if (state.open.includes(m.target)) renderEditor(); app.changed(); } }, `Save reply to ${m.target}`) : null));
    });
    if (scroll) log.scrollTop = log.scrollHeight;
  }
  const el = h('section', { class: 'kw', 'aria-label': 'Practice window: a simulated Kiro editor' },
    h('div', { class: 'kw-title' }, h('strong', {}, 'Practice simulator'), h('span', {}, ' Not the real Kiro. Nothing here leaves this page.'),
      h('button', { type: 'button', class: 'kw-btn kw-reset', onclick: () => app.reset() }, 'Reset this exercise')),
    h('div', { class: 'kw-body' }, act, side,
      h('div', { class: 'kw-main' }, tabs, editorBox),
      h('div', { class: 'kw-chat' }, h('h3', {}, 'Chat'), h('p', { class: 'kw-banner' }, BANNER),
        modeSel ? h('label', { for: 'kw-mode', class: 'kw-hint' }, 'Permission mode (read it off the menu; the practice does not pick one for you)') : null, modeSel,
        log, input, h('button', { type: 'button', class: 'kw-btn kw-send', onclick: send }, 'Send'))),
    msg);
  function refresh() { renderAct(); renderSide(); renderTabs(); renderEditor(); renderLog(false); }
  refresh();
  return { el, refresh, renderSide };
}
