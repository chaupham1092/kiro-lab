// Renders the learner's LESSON.md: scope banner first, checklist where the lesson says {{checks}}.
export function renderBanner(l) {
  const lines = [`> **Scope: ${l.scope} (${l.scope === 'P' ? 'project only' : l.scope === 'G' ? 'writes user-level Kiro state' : 'account or cloud'}).** This lesson writes its own files only inside this folder.`];
  if (l.ledger && l.ledger.length) {
    lines.push('> Kiro itself may also write the following. For each: what, where, how to undo.');
    for (const g of l.ledger) lines.push(`> - ${g.what}: \`${g.where}\`. Undo: ${g.undo}${g.verifiedBy === 'manual' ? ' (only you can do this; the Lab cannot)' : ''}.`);
  }
  lines.push('> Optional: run `lab snap` before you start to see exactly what changed later.');
  return lines.join('\n');
}

export function renderChecklist(l) {
  return l.checks.map((c) => {
    const tag = c.kind === 'verified' ? 'the Lab can see this' : 'evidence you supply';
    return `- [ ] ${c.say} (${tag}${c.required === false ? '; advice only' : ''})`;
  }).join('\n');
}

export function renderLesson(lessonMd, l) {
  return `${renderBanner(l)}\n\n${lessonMd.replace('{{checks}}', renderChecklist(l))}`;
}
