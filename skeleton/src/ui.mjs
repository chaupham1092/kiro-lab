// Pip's voice lines (from pack.json) and optional colour. Colour is off when NO_COLOR is set or output is not a terminal.
const CODES = { pass: '32', fail: '31', skip: '33' };

export const say = (pack, key, fallback) => (pack.voice && pack.voice[key]) || fallback;

export function paint(kind, text, env = process.env, isTty = process.stdout.isTTY) {
  if (!isTty || env.NO_COLOR !== undefined || !CODES[kind]) return text;
  return `\x1b[${CODES[kind]}m${text}\x1b[0m`;
}