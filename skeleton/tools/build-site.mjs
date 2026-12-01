// Builds the static textbook site (plain HTML and CSS, no scripts, no network) from the packs.
// Usage: node skeleton/tools/build-site.mjs [--out docs]    (also: npm run build-site)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderLesson } from '../src/render.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const APPS = [
  { dir: 'academy', blurb: 'A linear course for first-time Kiro users. Six lessons, one after the other, from your first run to leaving no trace.', kind: 'Lesson', plural: 'Lessons' },
  { dir: 'casebook', blurb: 'Broken Kiro setups to diagnose. Read the clues, find why the hook, rule or spec stays silent, and fix it. Take the cases in any order.', kind: 'Case', plural: 'Cases' },
];

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/<[^>]*>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function inline(text) {
  const codes = [];
  let s = text.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, __, c) => { codes.push(c.trim()); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[Number(i)])}</code>`);
}

function list(lines, i, indent) {
  const re = /^(\s*)([-*]|\d+\.) (.*)$/;
  const first = re.exec(lines[i]);
  const ordered = /\d/.test(first[2]);
  let out = `<${ordered ? 'ol' : 'ul'}>`;
  while (i < lines.length) {
    const m = re.exec(lines[i]);
    if (!m || m[1].length < indent) break;
    if (m[1].length > indent) break;
    let body = m[3];
    const task = /^\[( |x)\] /.exec(body);
    i++;
    let inner = '';
    while (i < lines.length && lines[i].trim() !== '') {
      const n = re.exec(lines[i]);
      if (n && n[1].length > indent) {
        const r = list(lines, i, n[1].length);
        inner += r.html; i = r.next;
      } else if (!n && /^\s+/.test(lines[i])) { body += ' ' + lines[i].trim(); i++; } else break;
    }
    if (task) {
      body = body.slice(4);
      out += `<li class="task"><label><input type="checkbox"> ${inline(body)}</label>${inner}</li>`;
    } else out += `<li>${inline(body)}${inner}</li>`;
  }
  return { html: `${out}</${ordered ? 'ol' : 'ul'}>`, next: i };
}

export function mdToHtml(md, opts = {}) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const seen = new Map();
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') { i++; continue; }
    const fence = /^```(\w*)\s*$/.exec(line);
    if (fence) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push(`<pre tabindex="0"><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }
    if (/^<details>\s*$/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^<\/details>\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      const sm = /^<summary>(.*)<\/summary>\s*$/.exec(buf[0] || '');
      const body = sm ? buf.slice(1) : buf;
      out.push(`<details><summary>${inline(sm ? sm[1] : 'Show')}</summary>\n${mdToHtml(body.join('\n'), { shift: 1 })}\n</details>`);
      continue;
    }
    const h = /^(#{1,4}) (.*)$/.exec(line);
    if (h) {
      const lvl = Math.min(h[1].length + (opts.shift || 0), 6);
      let id = slug(h[2]) || 'section';
      const n = seen.get(id) || 0; seen.set(id, n + 1); if (n) id += `-${n + 1}`;
      out.push(`<h${lvl} id="${id}">${inline(h[2])}</h${lvl}>`);
      i++; continue;
    }
    if (line.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^> ?/, ''));
      out.push(`<blockquote>${mdToHtml(buf.join('\n'), { shift: 99 }).replace(/<h6[^>]*>/g, '<p>').replace(/<\/h6>/g, '</p>')}</blockquote>`);
      continue;
    }
    if (line.startsWith('|') && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1] || '')) {
      const cells = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
      const head = cells(line);
      i += 2;
      let rows = '';
      while (i < lines.length && lines[i].startsWith('|')) rows += `<tr>${cells(lines[i++]).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`;
      out.push(`<div class="table-wrap" role="region" aria-label="Table" tabindex="0"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`);
      continue;
    }
    if (/^(\s*)([-*]|\d+\.) /.test(line)) {
      const r = list(lines, i, /^(\s*)/.exec(line)[1].length);
      out.push(r.html); i = r.next; continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() !== '' && !/^(```|#{1,4} |>|\||<details>)/.test(lines[i]) && !/^\s*([-*]|\d+\.) /.test(lines[i])) buf.push(lines[i++].trim());
    if (!buf.length) { buf.push(lines[i++]); }
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return out.join('\n');
}

const GHOST = '<svg class="ghost" viewBox="0 0 64 72" role="img" aria-label="Pip, a friendly ghost"><path d="M32 4C16 4 8 17 8 33v33l8-6 8 6 8-6 8 6 8-6 8 6V33C56 17 48 4 32 4z" fill="#e9e4f5"/><circle cx="23" cy="30" r="4.5" fill="#1a1426"/><circle cx="41" cy="30" r="4.5" fill="#1a1426"/><path d="M25 44q7 7 14 0" stroke="#1a1426" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';

function page({ title, depth, body, nav = '', crumbs = '' }) {
  const up = '../'.repeat(depth);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="Kiro Lab: learn Kiro by doing, and leave nothing behind.">
<link rel="stylesheet" href="${up}style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
<a class="brand" href="${up}index.html">Kiro Lab</a>
<nav aria-label="Site"><a href="${up}academy/index.html">Academy</a> <a href="${up}casebook/index.html">Casebook</a></nav>
</header>
<main id="main">
${crumbs}${body}
${nav}
</main>
<footer>Nothing in the Lab is permanent. MIT licensed.</footer>
</body>
</html>
`;
}

// The banner is rendered first by renderLesson; move it below the title so the page opens with the heading.
function unitHtml(u, meta) {
  let html = mdToHtml(renderLesson(u.md, u.lesson));
  const banner = /^<blockquote>[\s\S]*?<\/blockquote>\n?/.exec(html);
  if (banner) html = html.slice(banner[0].length);
  return html.replace(/(<h1[^>]*>.*?<\/h1>)/, (h1) => `${h1}\n${meta}\n${banner ? banner[0] : ''}`);
}
// Case titles in lesson.json end with a parenthesis that names the cause; keep it out of titles and links.
const shortTitle = (s) => s.replace(/ \(.*\)$/, '');
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
function write(f, text) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text.replace(/\r\n/g, '\n'), 'utf8'); }

// Home-page steps for a first-time learner. The clone URL comes from the root package.json "repository" field, if any.
function startHere(root) {
  let url = '';
  try { const r = readJson(path.join(root, 'package.json')).repository; url = (typeof r === 'string' ? r : r?.url || '').replace(/^git\+/, '').replace(/\.git$/, ''); } catch { /* no root package.json */ }
  const name = url ? url.split('/').pop() : '';
  const repo = url ? `<a href="${esc(url)}">the repository</a>` : 'the repository';
  const clone = url ? `<pre><code>git clone ${esc(url)}.git\ncd ${esc(name)}/apps/academy\nnpm run lab -- list</code></pre>` : '';
  return `<h2>Start here</h2>
<p>These pages are for reading. The exercises happen on your computer, inside Kiro. Full steps are in the README of ${repo}.</p>
<ol>
<li>Once: install Kiro IDE and sign in, Node.js 18 or newer, and Git.</li>
<li>Get the course: open a terminal in any folder and run:${clone}</li>
<li>Start a lesson: <code>npm run lab -- start 00-first-run-and-footprint</code>. It prints the path of a throwaway lab folder.</li>
<li>In Kiro choose File, Open Folder and open that printed folder (not the whole repository). Trust it when asked.</li>
<li>Open <code>LESSON.md</code> and press Ctrl+Shift+V to read it formatted. Follow it in Kiro's chat.</li>
<li>Check your work with <code>npm run lab -- check</code>, then remove everything with <code>npm run lab -- clean</code>. Next lesson, same way.</li>
</ol>`;
}

export function buildSite({ root = ROOT, out = path.join(ROOT, 'docs') } = {}) {
  const files = [];
  const put = (rel, text) => { write(path.join(out, rel), text); files.push(rel); };
  put('style.css', CSS);
  put('.nojekyll', '');
  const homeCards = [];
  for (const app of APPS) {
    const pdir = path.join(root, 'apps', app.dir);
    const pack = readJson(path.join(pdir, 'pack.json'));
    const built = pack.units.filter((u) => u.status === 'built');
    const units = built.map((u) => {
      const d = path.join(pdir, pack.unitsDir, u.id);
      return { id: u.id, lesson: readJson(path.join(d, 'lesson.json')), md: fs.readFileSync(path.join(d, 'lesson.md'), 'utf8') };
    });
    const linear = pack.navigation === 'linear';
    const rows = pack.units.map((u) => {
      const x = units.find((y) => y.id === u.id);
      const label = x ? (linear ? x.lesson.title : shortTitle(x.lesson.title)) : u.id.replace(/^\d+-/, '').replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
      return x
        ? `<li><a href="${u.id}.html">${esc(label)}</a> <span class="meta">${x.lesson.minutes} min, scope ${esc(x.lesson.scope)}</span></li>`
        : `<li><span class="planned">${esc(label)}</span> <span class="meta">coming later</span></li>`;
    }).join('\n');
    put(`${app.dir}/index.html`, page({
      title: `${pack.title} | Kiro Lab`, depth: 1,
      body: `<div class="hero">${GHOST}<div><h1>${esc(pack.title)}</h1><p class="lead">${esc(app.blurb)}</p></div></div>\n<p>Nothing here is permanent. Every exercise lives in a disposable folder, and each page lists anything Kiro itself writes elsewhere and how to undo it.</p>\n<h2>${app.plural}</h2>\n<${linear ? 'ol' : 'ul'} class="units">\n${rows}\n</${linear ? 'ol' : 'ul'}>\n<h2>Run it yourself</h2>\n<p>These pages are a read-along copy. To do the exercises, clone the repository, open <code>apps/${app.dir}</code> and run <code>npm run lab -- start &lt;id&gt;</code>. Node.js 18 or newer is the only requirement.</p>`,
    }));
    units.forEach((u, idx) => {
      const prev = units[idx - 1], next = units[idx + 1];
      const nav = `<nav class="pager" aria-label="${app.kind} navigation">${prev ? `<a rel="prev" href="${prev.id}.html">&larr; ${esc(shortTitle(prev.lesson.title))}</a>` : '<span></span>'}<a href="index.html">All ${app.plural.toLowerCase()}</a>${next ? `<a rel="next" href="${next.id}.html">${esc(shortTitle(next.lesson.title))} &rarr;</a>` : '<span></span>'}</nav>`;
      const crumbs = `<p class="crumbs"><a href="../index.html">Home</a> / <a href="index.html">${esc(pack.title)}</a> / ${esc(shortTitle(u.lesson.title))}</p>\n`;
      const surfaces = (u.lesson.surfaces || []).join(', ');
      const meta = `<p class="meta">Surfaces: ${esc(surfaces)}. Scope: ${esc(u.lesson.scope)}.</p>`;
      put(`${app.dir}/${u.id}.html`, page({
        title: `${shortTitle(u.lesson.title)} | ${pack.title}`, depth: 1, nav, crumbs,
        body: `<article class="unit">\n${unitHtml(u, meta)}\n</article>`,
      }));
    });
    homeCards.push(`<section class="card"><h2><a href="${app.dir}/index.html">${esc(pack.title)}</a></h2><p>${esc(app.blurb)}</p><p class="meta">${built.length} ${app.plural.toLowerCase()} built</p></section>`);
  }
  put('index.html', page({
    title: 'Kiro Lab: learn Kiro by doing', depth: 0,
    body: `<div class="hero">${GHOST}<div><h1>Kiro Lab</h1><p class="lead">Learn Kiro by doing, and leave nothing behind. Pip the ghost guides you from your first run to hooks and specs, and sweeps up after you.</p></div></div>
<p>Kiro Lab is a small skeleton for lesson packs, with two apps built on it. Every exercise happens in a disposable folder. Anything a lesson cannot avoid changing outside it is listed before you start, with the way to undo it.</p>
<div class="cards">${homeCards.join('\n')}</div>
${startHere(root)}`,
  }));
  return files;
}

const CSS = `:root{--bg:#14101f;--panel:#1f1830;--ink:#efeaf8;--muted:#b9b0cf;--accent:#ff9a3c;--link:#9fd0ff;--line:#3b2f57;--code:#0d0a16}
*{box-sizing:border-box}
html{font-size:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:1.0625rem/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.skip{position:absolute;left:-999px;top:0;background:var(--accent);color:#14101f;padding:.5rem 1rem;z-index:10}
.skip:focus{left:0}
a{color:var(--link)}
a:focus-visible,summary:focus-visible,[tabindex]:focus-visible,input:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.top{display:flex;flex-wrap:wrap;gap:1rem;align-items:center;justify-content:space-between;padding:.75rem 1.25rem;background:var(--panel);border-bottom:2px solid var(--accent)}
.brand{font-weight:700;font-size:1.25rem;color:var(--accent);text-decoration:none}
.top nav a{margin-left:1rem}
main{max-width:50rem;margin:0 auto;padding:1.5rem 1.25rem 3rem}
h1,h2,h3{line-height:1.25}
h1{font-size:2rem;margin:.5rem 0}
h2{font-size:1.45rem;margin-top:2.2rem;padding-bottom:.25rem;border-bottom:1px solid var(--line);color:#ffd3a1}
h3{font-size:1.15rem;margin-top:1.6rem}
.hero{display:flex;gap:1.25rem;align-items:center;margin-bottom:1rem}
.ghost{width:5.5rem;height:auto;flex:none}
.lead{font-size:1.2rem;color:var(--muted);margin:.25rem 0}
.meta,.crumbs{color:var(--muted);font-size:.95rem}
.planned{color:var(--muted)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr));gap:1rem;margin:1.5rem 0}
.card{background:var(--panel);border:1px solid var(--line);border-radius:.6rem;padding:0 1.1rem 1rem}
.card h2{border:0;margin-top:1rem}
.units li{margin:.5rem 0}
code{background:var(--code);padding:.1rem .35rem;border-radius:.25rem;font:.92em ui-monospace,Consolas,monospace;overflow-wrap:anywhere}
pre{background:var(--code);border:1px solid var(--line);border-radius:.5rem;padding:.9rem 1rem;overflow-x:auto;line-height:1.5}
pre code{padding:0;background:none;overflow-wrap:normal}
blockquote{margin:1.2rem 0;padding:.1rem 1rem;background:var(--panel);border-left:5px solid var(--accent);border-radius:0 .5rem .5rem 0}
.table-wrap{overflow-x:auto;margin:1rem 0}
table{border-collapse:collapse;width:100%}
th,td{border:1px solid var(--line);padding:.5rem .7rem;text-align:left;vertical-align:top}
th{background:var(--panel)}
li.task{list-style:none;margin-left:-1.2rem}
.pager{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-top:3rem;padding-top:1rem;border-top:1px solid var(--line)}
details{background:var(--panel);border:1px solid var(--line);border-radius:.5rem;padding:.6rem 1rem;margin:.8rem 0}
summary{cursor:pointer;font-weight:600}
footer{text-align:center;color:var(--muted);padding:1.5rem;border-top:1px solid var(--line)}
@media (max-width:40rem){.hero{flex-direction:column;align-items:flex-start}h1{font-size:1.65rem}}
@media (prefers-reduced-motion:no-preference){a{transition:color .15s}}
`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--out');
  const out = i > 0 ? path.resolve(process.argv[i + 1]) : path.join(ROOT, 'docs');
  const files = buildSite({ out });
  console.log(`Built ${files.length} files into ${out}`);
}
