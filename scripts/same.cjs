// Compares two scripts by meaning (syntax tree), ignoring spacing, comments and quote style.
const fs = require('fs'),
  acorn = require('acorn');
const strip = n => {
  if (Array.isArray(n)) return n.filter(x => !(x && x.type === 'EmptyStatement')).map(strip);
  if (n instanceof RegExp || typeof n === 'bigint') return String(n);
  // {"a": 1} and {a: 1} are the same key
  if (n && n.type === 'Property' && !n.computed && n.key.type === 'Literal')
    n.key = { type: 'Identifier', name: String(n.key.value) };
  if (n && typeof n === 'object') {
    const o = {};
    for (const k in n) if (!['start', 'end', 'raw', 'directive', 'loc', 'shorthand'].includes(k)) o[k] = strip(n[k]);
    return o;
  }
  return n;
};
const parse = f => strip(acorn.parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 2024 }));
const find = (a, b, p) => {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    if (Array.isArray(a) && a.length !== b.length) return p + ` length ${a.length} vs ${b.length}`;
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const r = find(a[k], b[k], p + '/' + k);
      if (r) return r;
    }
  }
  return p + `: ${JSON.stringify(a)?.slice(0, 200)} vs ${JSON.stringify(b)?.slice(0, 200)}`;
};
const d = find(parse(process.argv[2]), parse(process.argv[3]), '');
console.log(d ? 'DIFFERENT at ' + d : 'identical');
process.exit(d ? 1 : 0);
