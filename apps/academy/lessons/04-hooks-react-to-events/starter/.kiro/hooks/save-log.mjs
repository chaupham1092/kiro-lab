// Appends one line to evidence/hook-log.txt each time Kiro runs this hook.
// Kiro starts it in the project folder and sends the event as JSON on standard input.
import fs from 'node:fs';
import path from 'node:path';

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('end', () => {
  let file = '(no path)';
  try { file = JSON.parse(raw).file_path || file; } catch { /* keep the default */ }
  try {
    fs.mkdirSync('evidence', { recursive: true });
    fs.appendFileSync(path.join('evidence', 'hook-log.txt'), `saved: ${file} at ${new Date().toISOString()}\n`);
  } catch { /* a logging problem must never break the hook */ }
  process.exit(0);
});
