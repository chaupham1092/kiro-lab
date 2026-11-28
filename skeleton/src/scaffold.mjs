// lab new-pack: copy skeleton/template/pack into a new folder and set its name, title and knowledge-base path.
import fs from 'node:fs';
import path from 'node:path';
import { LabError, copyTree, readJson } from './fsguard.mjs';
import { SKELETON_DIR } from './pack.mjs';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const titleOf = (s) => s.split('-').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const posix = (p) => p.split(path.sep).join('/');

export function newPack(target, { kb } = {}) {
  const dir = path.resolve(target);
  if (fs.existsSync(dir) && (!fs.statSync(dir).isDirectory() || fs.readdirSync(dir).length)) {
    throw new LabError('target folder is not empty', 2, `${dir} already exists and has content`, 'choose a new folder name');
  }
  const name = slug(path.basename(dir));
  if (!name) throw new LabError('cannot make a pack name', 2, `"${path.basename(dir)}" has no letters or digits`, 'choose a folder name such as my-pack');
  const kbDir = kb ? path.resolve(kb) : path.join(SKELETON_DIR, '..', '.kiro', 'reference', 'kiro-knowledge');
  const bin = path.join(SKELETON_DIR, 'bin', 'lab.mjs');
  copyTree(path.join(SKELETON_DIR, 'template', 'pack'), dir);
  const packFile = path.join(dir, 'pack.json');
  const pack = { ...readJson(packFile), name, title: titleOf(name), knowledgeBase: posix(path.relative(dir, kbDir)) };
  fs.writeFileSync(packFile, JSON.stringify(pack, null, 2) + '\n');
  const pkgFile = path.join(dir, 'package.json');
  const pkg = { ...readJson(pkgFile), name: `kiro-lab-${name}`, scripts: { lab: `node ${posix(path.relative(dir, bin))}` } };
  fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');
  const readme = path.join(dir, 'README.md');
  fs.writeFileSync(readme, fs.readFileSync(readme, 'utf8').replace('# My Pack', `# ${pack.title}`));
  return { dir, name };
}