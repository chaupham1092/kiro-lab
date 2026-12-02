// The static site generator: every built unit gets a page, links are relative and resolve, output is clean.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildSite, mdToHtml, inline } from '../tools/build-site.mjs';
import { mk, REPO } from './helpers.mjs';

const out = mk('kiro-lab-site-');
const files = buildSite({ root: REPO, out });
const htmlFiles = files.filter((f) => f.endsWith('.html'));

test('every built unit has a page, plus home and both app indexes', () => {
  for (const [app, dir] of [['academy', 'lessons'], ['casebook', 'cases']]) {
    const pack = JSON.parse(fs.readFileSync(path.join(REPO, 'apps', app, 'pack.json'), 'utf8'));
    assert.ok(files.includes(`${app}/index.html`));
    for (const u of pack.units.filter((x) => x.status === 'built')) assert.ok(files.includes(`${app}/${u.id}.html`), u.id);
  }
  assert.ok(files.includes('index.html'));
});
test('pages are accessible and self-contained: lang, one h1, only the module script from sim/, relative links that resolve', () => {
  for (const f of htmlFiles) {
    const t = fs.readFileSync(path.join(out, f), 'utf8');
    assert.match(t, /<html lang="en">/, f);
    assert.equal((t.match(/<h1[ >]/g) || []).length, 1, `${f} h1 count`);
    for (const m of t.matchAll(/<script[^>]*>/g)) assert.match(m[0], /^<script type="module" src="(\.\.\/)?sim\/ui\/lesson-page\.mjs">$/, `${f}: unexpected script`);
    if (t.includes('data-sim=')) assert.match(t, /sim\/ui\/lesson-page\.mjs/, f);
    for (const m of t.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
      if (/^https?:/.test(m[1])) continue;
      assert.ok(!m[1].startsWith('/'), `${f}: absolute link ${m[1]}`);
      assert.ok(fs.existsSync(path.resolve(out, path.dirname(f), m[1])), `${f}: broken link ${m[1]}`);
    }
  }
});
test('lesson 02 is interactive: practice mount, sim file with voice, engine copied, no CLI commands on the page', () => {
  const t = fs.readFileSync(path.join(out, 'academy/02-steering-house-rules.html'), 'utf8');
  assert.match(t, /id="practice"[^>]*data-sim="02-steering-house-rules\.sim\.json"/);
  assert.ok(t.indexOf('Worked example') < t.indexOf('id="practice"') && t.indexOf('id="practice"') < t.indexOf('Check yourself'));
  assert.doesNotMatch(t, /npm run lab|lab (start|snap|check|clean|diff)/);
  const sim = JSON.parse(fs.readFileSync(path.join(out, 'academy/02-steering-house-rules.sim.json'), 'utf8'));
  assert.ok(sim.voice.pass);
  for (const f of ['sim/vfs.mjs', 'sim/chat.mjs', 'sim/ui/shell.mjs', 'sim/sim.css', 'builders.html']) assert.ok(files.includes(f), f);
});
test('files are UTF-8 without a BOM and use LF', () => {
  for (const f of files) {
    const b = fs.readFileSync(path.join(out, f));
    assert.notDeepEqual([...b.subarray(0, 3)], [0xef, 0xbb, 0xbf], f);
    assert.ok(!b.includes(13), `${f} has CR`);
  }
});
test('markdown subset: escaping, code, tables, nested lists, task items', () => {
  assert.equal(inline('a <b> `x<y`'), 'a &lt;b&gt; <code>x&lt;y</code>');
  assert.match(mdToHtml('| a | b |\n|---|---|\n| 1 | 2 |'), /<th scope="col">a<\/th>.*<td>2<\/td>/);
  assert.match(mdToHtml('- a\n  - b\n- [ ] c'), /<ul><li>a<ul><li>b<\/li><\/ul><\/li><li class="task">/);
  assert.match(mdToHtml('```text\n<x>\n```'), /&lt;x&gt;/);
});

test('every built unit with a sim.json has a page with exactly one practice mount and no leftover markers', () => {
  for (const app of ['academy', 'casebook']) {
    const dir = app === 'academy' ? 'lessons' : 'cases';
    for (const unit of fs.readdirSync(path.join(REPO, 'apps', app, dir))) {
      const sim = path.join(REPO, 'apps', app, dir, unit, 'sim.json');
      if (!fs.existsSync(sim)) continue;
      const html = fs.readFileSync(path.join(out, app, `${unit}.html`), 'utf8');
      assert.equal((html.match(/data-sim=/g) || []).length, 1, `${app}/${unit} practice mount count`);
      assert.doesNotMatch(html, /\{\{(practice|checks)\}\}/, `${app}/${unit} leftover marker`);
      assert.ok(fs.existsSync(path.join(out, app, `${unit}.sim.json`)), `${app}/${unit} sim json must be copied`);
    }
  }
});