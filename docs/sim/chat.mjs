// Scripted practice chat. No AI, no network: the reply comes from the unit's prepared rules and the simulated steering files.
// Deterministic: the same files and prompt give the same reply.
import { parseFrontMatter } from './frontmatter.mjs';

export const STEERING_DIR = '.kiro/steering';
export const BANNER = 'Practice simulator. These replies are prepared, not written by an AI. Real Kiro replies vary, and steering is guidance, not a guarantee.';

// Names the prompt refers to: "#name" anywhere, or "/name" as the first word.
export function references(prompt) {
  const names = [];
  const lead = /^\s*\/([\w.-]+)/.exec(prompt);
  if (lead) names.push(lead[1]);
  for (const m of prompt.matchAll(/(?:^|\s)#([\w.-]+)/g)) names.push(m[1]);
  return [...new Set(names)];
}

export function steeringFiles(vfs) {
  return vfs.list(STEERING_DIR).filter((p) => p.endsWith('.md') && !p.slice(STEERING_DIR.length + 1).includes('/')).map((path) => {
    const text = vfs.read(path);
    const name = path.slice(STEERING_DIR.length + 1).replace(/\.md$/, '');
    const fm = parseFrontMatter(text);
    if (fm.ok && !fm.startsAtByteZero) return { path, name, mode: 'unread', body: '', why: 'its front matter does not start at the first byte of the file. In this practice that means the file is not applied. What real Kiro does with such a file has not been tested.' };
    if (!fm.ok) return { path, name, mode: 'always', body: text, why: 'no front matter, which counts as always' };
    const inc = fm.data.inclusion;
    if (inc === 'always' || inc === 'manual') return { path, name, mode: inc, body: fm.body, why: `inclusion: ${inc}` };
    return { path, name, mode: 'other', body: '', why: `inclusion: ${inc === undefined ? '(missing)' : inc} is not simulated in this lesson` };
  });
}

function markersOf(text, re) {
  if (!re) return [];
  const out = [];
  for (const m of text.matchAll(new RegExp(re, 'g'))) if (!out.includes(m[0])) out.push(m[0]);
  return out;
}

export function reply(vfs, prompt, spec = {}) {
  const refs = references(prompt);
  const files = steeringFiles(vfs);
  const included = [], notes = [], always = [], manual = [];
  for (const f of files) {
    if (f.mode === 'always') { included.push({ path: f.path, mode: 'always' }); always.push(...markersOf(f.body, spec.markers)); notes.push(`Included: ${f.name}.md (${f.why})`); }
    else if (f.mode === 'manual' && refs.includes(f.name)) { included.push({ path: f.path, mode: 'manual' }); manual.push(...markersOf(f.body, spec.markers)); notes.push(`Included: ${f.name}.md (manual, because you wrote #${f.name})`); }
    else if (f.mode === 'manual') notes.push(`Not included: ${f.name}.md (manual: type #${f.name} to include it)`);
    else notes.push(`Not applied: ${f.name}.md, ${f.why}`);
  }
  for (const r of refs) if (!files.some((f) => f.name === r)) notes.push(`No steering file named ${r}.md was found for #${r}`);
  if (!files.length && refs.length) notes.push('No steering files in .kiro/steering yet');
  const markers = [...new Set([...manual, ...always.filter((m) => !manual.includes(m))])];
  const plain = prompt.replace(/(?:^|\s)#[\w.-]+/g, ' ').replace(/^\s*\/[\w.-]+/, ' ').replace(/\s+/g, ' ').trim();
  const rule = (spec.rules || []).find((r) => new RegExp(r.match, 'i').test(plain));
  let say = (rule ? rule.say : spec.fallback || 'This is a practice chat with prepared replies.').replace('{{markers}}', markers.length ? markers.join(' and ') : 'nothing: no included file asks for a marker');
  // An edit that needs an existing file turns into plain text when the file is missing.
  let edit = rule && rule.edit ? { path: rule.edit.path, content: rule.edit.content } : null;
  if (edit && rule.edit.needsExisting && !vfs.exists(edit.path)) { say = rule.edit.missing || `${edit.path} does not exist yet.`; edit = null; }
  const lines = rule && rule.noMarkers ? [] : markers;
  // Markers that match spec.startMarkers go above the answer, the others below it.
  const startRe = spec.startMarkers ? new RegExp(`^(?:${spec.startMarkers})$`) : null;
  const head = startRe ? lines.filter((m) => startRe.test(m)) : [];
  return {
    text: [...head, say, ...lines.filter((m) => !head.includes(m))].join('\n'), included, referenced: refs, notes, markers: lines,
    edit, run: rule && rule.run ? { command: rule.run.command, output: rule.run.output } : null, draft: rule && rule.draft ? rule.draft : null,
  };
}
// Runs the unit's prepared command effect, if any: appends text to a file. Returns the path written or null. Nothing is executed.
export function commandEffect(vfs, spec, command, file) {
  const fx = ((spec && spec.commandEffects) || {})[command];
  if (!fx || !fx.append) return null;
  const text = fx.append.text.replace('{{file}}', file || '(no path)');
  vfs.write(fx.append.path, (vfs.exists(fx.append.path) ? vfs.read(fx.append.path) : '') + text);
  return fx.append.path;
}

// Which evidence file the Save reply button writes to: the first saveTo entry that fits.
export function saveTarget(spec, result) {
  const hit = (spec.saveTo || []).find((s) => !s.whenReferenced || result.referenced.length > 0);
  return hit ? hit.path : null;
}
