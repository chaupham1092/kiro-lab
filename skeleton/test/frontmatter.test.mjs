import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontMatter, serializeFrontMatter } from '../src/frontmatter.mjs';
import { rnd } from './helpers.mjs';

test('front matter: byte-zero rule, BOM, CRLF, quotes, arrays, empty block', () => {
  assert.equal(parseFrontMatter('---\ninclusion: always\n---\nbody').startsAtByteZero, true);
  assert.equal(parseFrontMatter('\n---\ninclusion: always\n---\n').startsAtByteZero, false);
  assert.equal(parseFrontMatter(' ---\ninclusion: always\n---\n').startsAtByteZero, false);
  const bom = parseFrontMatter('\ufeff---\ninclusion: always\n---\n');
  assert.equal(bom.bom, true); assert.equal(bom.startsAtByteZero, false); assert.equal(bom.data.inclusion, 'always');
  assert.equal(parseFrontMatter('---\r\ninclusion: manual\r\n---\r\nx').data.inclusion, 'manual');
  assert.deepEqual(parseFrontMatter('---\na: "x y"\nb: [p, q]\n---\n').data, { a: 'x y', b: ['p', 'q'] });
  assert.equal(parseFrontMatter('---\n---\nbody').ok, true);
  assert.equal(parseFrontMatter('no block here').ok, false);
  assert.equal(parseFrontMatter('---\nunterminated: yes\n').ok, false);
});

test('Property 3: front matter round trip and byte-zero rule (400 seeded cases; validates 3.1, 11.2)', () => {
  const r = rnd(7);
  const alpha = 'abcdefghij';
  const word = () => Array.from({ length: 1 + Math.floor(r() * 6) }, () => alpha[Math.floor(r() * alpha.length)]).join('');
  for (let i = 0; i < 400; i++) {
    const data = {};
    for (let k = 0; k < 1 + Math.floor(r() * 4); k++) data['k' + k] = r() < 0.3 ? [word(), word()] : word();
    const text = serializeFrontMatter(data) + 'body';
    const p = parseFrontMatter(text);
    assert.deepEqual(p.data, data);
    assert.equal(p.startsAtByteZero, true);
    const prefix = ['\n', ' ', '\t', '\ufeff', '\n\n '][Math.floor(r() * 5)];
    assert.equal(parseFrontMatter(prefix + text).startsAtByteZero, false);
  }
});
