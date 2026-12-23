// Joins the files in src/ (in the order given by src/order.mjs) into the single game.js the site loads.
//   npm run build   -> game.js      what players get: comments and extra spacing removed
//   npm run dev     -> game.dev.js  readable, plus the window.__cg handle the tests use
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { minify } from 'terser';
import order from '../src/order.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dev = process.argv.includes('--dev');
const files = dev ? [...order.slice(0, -1), 'dev/test-hooks.js', order.at(-1)] : order;

const onDisk = readdirSync(root + 'src', { recursive: true })
  .map(f => String(f).replaceAll('\\', '/'))
  .filter(f => f.endsWith('.js') && !f.startsWith('dev/'));
const missing = onDisk.filter(f => !order.includes(f));
if (missing.length) throw new Error('Not listed in src/order.mjs: ' + missing.join(', '));

const body = files.map(f => `// ==== ${f}\n${readFileSync(root + 'src/' + f, 'utf8')}`).join('\n');
const source = `"use strict";\n{\n${body}\n}\n`;
if (dev) {
  writeFileSync(root + 'game.dev.js', source);
  console.log('game.dev.js', source.length, 'bytes');
} else {
  // only spacing and comments go; names and logic are left exactly as written
  const { code } = await minify(source, {
    compress: false,
    mangle: false,
    format: { comments: false, max_line_len: 2000 },
  });
  writeFileSync(root + 'game.js', code);
  console.log('game.js', code.length, 'bytes');
}
