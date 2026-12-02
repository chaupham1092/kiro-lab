// Virtual file tree for the browser simulator. Pure data, no Node or DOM imports.
// Project files live at plain relative paths. The fake Kiro home lives under HOME_ROOT and is read-only unless opted in.
export const HOME_ROOT = '~/.kiro';

export class VfsError extends Error {}

// Returns a clean relative path or throws. No absolute paths, no "..", no empty parts, no control characters.
export function normalizePath(p) {
  if (typeof p !== 'string') throw new VfsError('path must be text');
  let s = p.replace(/\\/g, '/').trim();
  if (s === HOME_ROOT || s.startsWith(`${HOME_ROOT}/`)) {
    if (s === HOME_ROOT) return HOME_ROOT;
    return `${HOME_ROOT}/${normalizePath(s.slice(HOME_ROOT.length + 1))}`;
  }
  if (s.startsWith('/') || /^[A-Za-z]:/.test(s) || s.startsWith('~')) throw new VfsError(`"${p}" is not a path inside the project`);
  const parts = [];
  for (const raw of s.split('/')) {
    const part = raw.trim();
    if (part === '' || part === '.') continue;
    if (part === '..') throw new VfsError(`"${p}" goes outside the project`);
    if (/[\u0000-\u001f<>:"|?*]/.test(part)) throw new VfsError(`"${p}" has a character that is not allowed in a file name`);
    parts.push(part);
  }
  if (!parts.length) throw new VfsError('path is empty');
  return parts.join('/');
}

const isHome = (p) => p === HOME_ROOT || p.startsWith(`${HOME_ROOT}/`);

export class Vfs {
  constructor({ files = {}, home = {}, homeWritable = false } = {}) {
    this.homeWritable = homeWritable;
    this.map = new Map();
    for (const [p, t] of Object.entries(files)) this.map.set(normalizePath(p), String(t));
    for (const [p, t] of Object.entries(home)) this.map.set(`${HOME_ROOT}/${normalizePath(p)}`, String(t));
  }
  _writable(p) {
    if (p === HOME_ROOT) throw new VfsError('that is a folder');
    if (isHome(p) && !this.homeWritable) throw new VfsError('the fake Kiro home is read-only in this practice');
  }
  exists(p) { return this.map.has(normalizePath(p)); }
  read(p) { const k = normalizePath(p); if (!this.map.has(k)) throw new VfsError(`no file ${k}`); return this.map.get(k); }
  write(p, text) { const k = normalizePath(p); this._writable(k); this.map.set(k, String(text)); return k; }
  remove(p) { const k = normalizePath(p); this._writable(k); return this.map.delete(k); }
  rename(from, to) {
    const a = normalizePath(from), b = normalizePath(to);
    this._writable(a); this._writable(b);
    if (!this.map.has(a)) throw new VfsError(`no file ${a}`);
    if (this.map.has(b)) throw new VfsError(`${b} already exists`);
    this.map.set(b, this.map.get(a)); this.map.delete(a);
    return b;
  }
  // Sorted file paths. Without a prefix: project files only. With the home root as prefix: home files.
  list(prefix = '') {
    const pre = prefix ? normalizePath(prefix).replace(/\/?$/, '/') : '';
    return [...this.map.keys()].filter((k) => (pre ? k.startsWith(pre) : !isHome(k))).sort();
  }
  // Nested view for the explorer: { name, path, dir, children }.
  tree(prefix = '') {
    const root = { name: prefix || '', path: prefix, dir: true, children: [] };
    const base = prefix ? normalizePath(prefix).length + 1 : 0;
    for (const p of this.list(prefix)) {
      const parts = p.slice(base).split('/');
      let node = root;
      parts.forEach((name, i) => {
        const path = (prefix ? `${normalizePath(prefix)}/` : '') + parts.slice(0, i + 1).join('/');
        let kid = node.children.find((c) => c.name === name);
        if (!kid) { kid = { name, path, dir: i < parts.length - 1, children: [] }; node.children.push(kid); }
        node = kid;
      });
    }
    const order = (n) => { n.children.sort((a, b) => (b.dir - a.dir) || a.name.localeCompare(b.name)); n.children.forEach(order); };
    order(root);
    return root;
  }
  // Fingerprint of the fake home: path to text.
  snapshot() { return Object.fromEntries(this.list(HOME_ROOT).map((p) => [p, this.map.get(p)])); }
  diff(snap) {
    const now = this.snapshot();
    const added = Object.keys(now).filter((p) => !(p in snap));
    const removed = Object.keys(snap).filter((p) => !(p in now));
    const changed = Object.keys(now).filter((p) => p in snap && snap[p] !== now[p]);
    return { added, removed, changed };
  }
  toJSON() { return { homeWritable: this.homeWritable, files: Object.fromEntries([...this.map].filter(([k]) => !isHome(k))), home: Object.fromEntries([...this.map].filter(([k]) => isHome(k)).map(([k, v]) => [k.slice(HOME_ROOT.length + 1), v])) }; }
  static fromJSON(o) { return new Vfs(o || {}); }
}
