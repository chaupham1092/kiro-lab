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
test('pages are accessible and self-contained: lang, one h1, no scripts, relative links that resolve', () => {
  for (const f of htmlFiles) {
    const t = fs.readFileSync(path.join(out, f), 'utf8');
    assert.match(t, /<html lang="en">/, f);
    assert.equal((t.match(/<h1[ >]/g) || []).length, 1, `${f} h1 count`);
    assert.doesNotMatch(t, /<script/, f);
    for (const m of t.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
      if (/^https?:/.test(m[1])) continue;
      assert.ok(!m[1].startsWith('/'), `${f}: absolute link ${m[1]}`);
      assert.ok(fs.existsSync(path.resolve(out, path.dirname(f), m[1])), `${f}: broken link ${m[1]}`);
    }
  }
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
