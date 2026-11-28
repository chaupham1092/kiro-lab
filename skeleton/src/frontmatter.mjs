// Minimal front matter reader and writer (flat keys, quoted scalars, inline arrays).
export function parseFrontMatter(text) {
  const bom = text.charCodeAt(0) === 0xfeff;
  const t = bom ? text.slice(1) : text;
  const lines = t.split(/\r?\n/);
  let k = 0;
  while (k < lines.length && lines[k].trim() === '') k++;
  const out = { ok: false, startsAtByteZero: false, bom, data: {}, body: t };
  if (k >= lines.length || !/^[ \t]*---[ \t]*$/.test(lines[k])) return out;
  let j = k + 1;
  while (j < lines.length && !/^---[ \t]*$/.test(lines[j])) j++;
  if (j >= lines.length) return out;
  out.ok = true;
  out.startsAtByteZero = !bom && k === 0 && lines[0].startsWith('---');
  out.body = lines.slice(j + 1).join('\n');
  for (const line of lines.slice(k + 1, j)) {
    const m = /^([A-Za-z][\w-]*):[ \t]*(.*)$/.exec(line);
    if (m) out.data[m[1]] = parseScalar(m[2].trim());
  }
  return out;
}

function parseScalar(v) {
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    return inner === '' ? [] : inner.split(',').map((s) => parseScalar(s.trim()));
  }
  if ((v.startsWith('"') && v.endsWith('"') && v.length >= 2) || (v.startsWith("'") && v.endsWith("'") && v.length >= 2)) return v.slice(1, -1);
  return v;
}

export function serializeFrontMatter(data) {
  const lines = Object.entries(data).map(([k, v]) =>
    `${k}: ${Array.isArray(v) ? '[' + v.map((x) => JSON.stringify(String(x))).join(', ') + ']' : JSON.stringify(String(v))}`);
  return `---\n${lines.join('\n')}\n---\n`;
}
