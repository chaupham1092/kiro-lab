// Renders the learner's LESSON.md: scope banner first, checklist where the lesson says {{checks}}.
// opts.web is set by the site builder for units with a sim.json: no command-line wording, checklist from sim.json.
const SCOPE = { P: 'project only', G: 'writes user-level Kiro state', A: 'account or cloud' };
export function renderBanner(l, opts = {}) {
  const lines = [];
  if (opts.web) {
    lines.push(`> **Scope: ${l.scope} (${SCOPE[l.scope] || ''}).** The practice window lives in this page and changes nothing on your computer.`);
    if (l.ledger && l.ledger.length) {
      lines.push('> If you repeat the exercise in real Kiro, Kiro itself may also write the following:');
      for (const g of l.ledger) lines.push(`> - ${g.what}: \`${g.where}\`.`);
    }
    return lines.join('\n');
  }
  lines.push(`> **Scope: ${l.scope} (${SCOPE[l.scope]}).** This lesson writes its own files only inside this folder.`);
  if (l.ledger && l.ledger.length) {
    lines.push('> Kiro itself may also write the following. For each: what, where, how to undo.');
    for (const g of l.ledger) lines.push(`> - ${g.what}: \`${g.where}\`. Undo: ${g.undo}${g.verifiedBy === 'manual' ? ' (only you can do this; the Lab cannot)' : ''}.`);
  }
  lines.push('> Optional: run `lab snap` before you start to see exactly what changed later.');
  return lines.join('\n');
}
export function renderChecklist(l, opts = {}) {
  if (opts.web) return opts.checks.map((c) => `- [ ] ${c.say}${c.required === false ? ' (advice only)' : ''}`).join('\n');
  return l.checks.map((c) => {
    const tag = c.kind === 'verified' ? 'the Lab can see this' : 'evidence you supply';
    return `- [ ] ${c.say} (${tag}${c.required === false ? '; advice only' : ''})`;
  }).join('\n');
}
export function renderLesson(lessonMd, l, opts = {}) {
  const md = opts.web ? lessonMd : lessonMd.replace('{{practice}}', 'This unit has an interactive practice window on the lesson website. Do the exercise there.');
  return `${renderBanner(l, opts)}\n\n${md.replace('{{checks}}', renderChecklist(l, opts))}`;
}
