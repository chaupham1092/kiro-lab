// PostFileSave hook. Lints every pack under apps/ and prints findings. Read-only, always exits 0.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../src/cli.mjs';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('end', () => {
  try {
    const apps = path.join(repo, 'apps');
    const lines = [];
    const add = (s) => lines.push(s);
    for (const name of fs.existsSync(apps) ? fs.readdirSync(apps) : []) {
      const dir = path.join(apps, name);
      if (!fs.existsSync(path.join(dir, 'pack.json'))) continue;
      main(['lint', '--pack', dir], process.env, dir, (s) => add(`${name}: ${s}`), (s) => add(`${name}: ${s}`));
    }
    const bad = lines.filter((l) => /ERROR|error/.test(l));
    process.stdout.write((bad.length ? bad : ['lint: no errors']).join('\n') + '\n');
  } catch (e) {
    process.stdout.write(`lint hook skipped: ${e.message}\n`);
  }
  process.exit(0);
});