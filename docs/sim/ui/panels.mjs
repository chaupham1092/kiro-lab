// Kiro panels shown in the side bar. Each returns an element built from the current simulated files.
import { h } from './dom.mjs';
import { steeringFiles } from '../chat.mjs';
import { HOME_ROOT } from '../vfs.mjs';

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

export const PANEL_VIEWS = { explorer: { label: 'Files', icon: 'F' }, steering: { label: 'Kiro', icon: 'K' } };
