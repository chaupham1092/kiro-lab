// PreToolUse guard. Reads the event JSON on stdin. Exit 2 (block) when the tool input names the real Kiro home folder.
import os from 'node:os';
import path from 'node:path';

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('end', () => {
  let event = {};
  try { event = JSON.parse(raw || '{}'); } catch { process.exit(0); }
  // Look only at where a tool acts (paths, commands), not at the text it writes, so lesson prose may mention the folder.
  const CONTENT_KEYS = new Set(['text', 'content', 'contents', 'oldstr', 'newstr', 'old_str', 'new_str', 'prompt', 'message', 'body']);
  const strip = (v) => (Array.isArray(v) ? v.map(strip)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !CONTENT_KEYS.has(k.toLowerCase())).map(([k, x]) => [k, strip(x)]))
    : v);
  const text = JSON.stringify(strip(event.tool_input ?? {})).replace(/\\\\/g, '/').replace(/\\/g, '/').toLowerCase();
  const home = os.homedir().replace(/\\/g, '/').toLowerCase();
  const kh = process.env.KIRO_HOME ? path.resolve(process.env.KIRO_HOME).replace(/\\/g, '/').toLowerCase() : '';
  const sandboxed = kh.includes('/.lab/sandbox/');
  const hit = [`${home}/.kiro`, '~/.kiro', '$home/.kiro', '%userprofile%/.kiro'].some((s) => text.includes(s));
  if (hit && !sandboxed) {
    process.stderr.write('Blocked by the lab guard: this would touch your real Kiro home folder. Work inside the lab workspace instead.\n');
    process.exit(2);
  }
  process.exit(0);
});