// Rumus Google Sheets yang dibutuhkan topik 1.2. Pemisah boleh koma atau titik koma.
export class FormulaError extends Error { constructor(code, why) { super(code); this.why = why; } }
const fail = (code, why) => { throw new FormulaError(code, why); };

const TOKENS = /\s*(?:(\d+(?:[.]\d+)?%?)|"((?:[^"]|"")*)"|(\$?[A-Za-z]{1,2}\$?\d+(?::\$?[A-Za-z]{1,2}\$?\d+)?)|([A-Za-z][A-Za-z.]*)(?=\s*\()|(<>|>=|<=|[-+*/^&=<>(),;]))/y;
function tokens(text) {
  const list = [];
  TOKENS.lastIndex = 0;
  while (TOKENS.lastIndex < text.trimEnd().length) {
    const at = TOKENS.lastIndex;
    const m = TOKENS.exec(text);
    if (!m) fail('#ERROR!', `Ada bagian yang belum dapat dibaca: ${text.slice(at).trim().slice(0, 12)}`);
    if (m[1] !== undefined) list.push(['number', m[1].endsWith('%') ? parseFloat(m[1]) / 100 : Number(m[1])]);
    else if (m[2] !== undefined) list.push(['text', m[2].replaceAll('""', '"')]);
    else if (m[3]) list.push(['ref', m[3].replaceAll('$', '').toUpperCase()]);
    else if (m[4]) list.push(['name', m[4].toUpperCase()]);
    else list.push(['sign', m[5]]);
  }
  return list;
}
const place = (ref) => { const [, letters, row] = ref.match(/^([A-Z]+)(\d+)$/); return [[...letters].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1, Number(row) - 1]; };
export function cellsOf(ref) {
  const [a, b = a] = ref.split(':').map(place);
  const list = [];
  for (let r = Math.min(a[1], b[1]); r <= Math.max(a[1], b[1]); r += 1) for (let c = Math.min(a[0], b[0]); c <= Math.max(a[0], b[0]); c += 1) list.push([r, c]);
  return list;
}

const flat = (args) => args.flatMap((x) => (Array.isArray(x) ? x : [x]));
const numbers = (args) => flat(args).filter((x) => typeof x === 'number');
const number = (x) => { if (Array.isArray(x)) fail('#VALUE!', 'Yang dibutuhkan satu sel, bukan rentang.'); if (x === null || x === '') return 0; if (typeof x === 'number') return x; if (typeof x === 'boolean') return Number(x); return fail('#VALUE!', 'Ada teks yang ikut dihitung sebagai angka.'); };
const same = (a, b) => (typeof a === 'string' && typeof b === 'string' ? a.toLowerCase() === b.toLowerCase() : a === b);
const compare = { '=': same, '<>': (a, b) => !same(a, b), '>': (a, b) => a > b, '<': (a, b) => a < b, '>=': (a, b) => a >= b, '<=': (a, b) => a <= b };
// Kriteria seperti ">50000", "Teh", atau isi sebuah sel.
function matcher(rule) {
  const [, sign, rest] = String(rule ?? '').match(/^(<>|>=|<=|>|<|=)?(.*)$/s);
  const wanted = rest !== '' && !Number.isNaN(Number(rest)) ? Number(rest) : rest;
  return (value) => ((sign && !['=', '<>'].includes(sign) && typeof value !== typeof wanted) ? false : compare[sign ?? '='](value, wanted));
}
function pickRows(pairs) {
  const size = pairs[0]?.[0]?.length;
  if (!size || pairs.some(([range]) => !Array.isArray(range) || range.length !== size)) fail('#VALUE!', 'Semua rentang harus sama panjang.');
  const tests = pairs.map(([range, rule]) => [range, matcher(rule)]);
  return Array.from({ length: size }, (_, i) => tests.every(([range, ok]) => ok(range[i])));
}
const inPairs = (list) => { if (list.length % 2 || !list.length) fail('#N/A', 'Setiap rentang harus memiliki satu syarat.'); return Array.from({ length: list.length / 2 }, (_, i) => [list[2 * i], list[2 * i + 1]]); };
const list = (x) => (Array.isArray(x) ? x : [x]);
const mean = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : fail('#DIV/0!', 'Tidak ada angka yang dapat dirata-rata.'));
const total = (values) => values.reduce((a, b) => a + b, 0);
const FUNCTIONS = {
  SUM: (...a) => total(numbers(a)), AVERAGE: (...a) => mean(numbers(a)), COUNT: (...a) => numbers(a).length, COUNTA: (...a) => flat(a).filter((x) => x !== null).length,
  MIN: (...a) => Math.min(...numbers(a)), MAX: (...a) => Math.max(...numbers(a)),
  ROUND: (x, digits = 0) => Number(`${Math.round(Number(`${number(x)}e${number(digits)}`))}e${-number(digits)}`),
  COUNTIF: (range, rule) => pickRows([[list(range), rule]]).filter(Boolean).length,
  COUNTIFS: (...a) => pickRows(inPairs(a)).filter(Boolean).length,
  SUMIF: (range, rule, sum = range) => { if (list(sum).length !== list(range).length) fail('#VALUE!', 'Semua rentang harus sama panjang.'); const on = pickRows([[list(range), rule]]); return total(list(sum).filter((x, i) => on[i] && typeof x === 'number')); },
  SUMIFS: (sum, ...a) => { const on = pickRows(inPairs(a)); if (list(sum).length !== on.length) fail('#VALUE!', 'Rentang SUMIFS harus sama panjang.'); return total(list(sum).filter((x, i) => on[i] && typeof x === 'number')); },
  AVERAGEIF: (range, rule, avg = range) => { const on = pickRows([[list(range), rule]]); return mean(list(avg).filter((x, i) => on[i] && typeof x === 'number')); },
  XLOOKUP: (key, where, give, missing) => { if (list(where).length !== list(give).length) fail('#VALUE!', 'Rentang pencarian dan rentang hasil harus sama panjang.'); const i = list(where).findIndex((x) => same(x, key)); return i >= 0 ? list(give)[i] : missing ?? fail('#N/A', 'Nilai yang dicari tidak ditemukan.'); },
};

// read(baris, kolom) mengembalikan isi sel. Hasil: { value } atau { error, why }.
export function evaluate(text, read) {
  const used = [];
  try {
    const parts = tokens(text.trim().replace(/^=/, ''));
    let at = 0;
    const peek = (...signs) => parts[at]?.[0] === 'sign' && signs.includes(parts[at][1]);
    const take = (sign) => { if (!peek(sign)) fail('#ERROR!', sign === ')' ? 'Ada kurung tutup yang belum ditulis.' : `Tanda ${sign} belum ditulis.`); at += 1; };
    const binary = (next, table) => () => { let left = next(); while (peek(...Object.keys(table))) { const sign = parts[at][1]; at += 1; left = table[sign](left, next()); } return left; };
    const atom = () => {
      const [kind, value] = parts[at] ?? fail('#ERROR!', 'Rumusnya belum selesai ditulis.');
      at += 1;
      if (kind === 'number' || kind === 'text') return value;
      if (kind === 'ref') { used.push(value); const found = cellsOf(value).map(([r, c]) => read(r, c)); return value.includes(':') ? found : found[0]; }
      if (kind === 'name') return call(value);
      if (value === '-') return -number(atom());
      if (value === '+') return number(atom());
      if (value === '(') { const inner = compareLevel(); take(')'); return inner; }
      return fail('#ERROR!', `Letak tanda ${value} belum tepat.`);
    };
    function call(name) {
      take('(');
      const args = [];
      const start = at;
      const one = () => { try { return compareLevel(); } catch (error) { if (name !== 'IFERROR' || args.length || error.message === '#ERROR!') throw error; let depth = 0; for (; at < parts.length; at += 1) { if (peek('(')) depth += 1; if (peek(')')) { if (!depth) break; depth -= 1; } if (!depth && peek(',', ';')) break; } return error; } };
      while (!peek(')')) { args.push(one()); if (peek(',', ';')) { at += 1; if (peek(')')) fail('#ERROR!', 'Ada koma tanpa isi setelahnya.'); } else break; }
      take(')');
      if (name === 'IFERROR') return args[0] instanceof Error ? args[1] ?? '' : args[0];
      if (!FUNCTIONS[name]) fail('#NAME?', `Function ${name} tidak dikenal. Periksa ejaannya.`);
      if (at === start + 1) fail('#N/A', `Function ${name} belum diberi isi.`);
      return FUNCTIONS[name](...args);
    }
    const power = binary(atom, { '^': (a, b) => number(a) ** number(b) });
    const product = binary(power, { '*': (a, b) => number(a) * number(b), '/': (a, b) => (number(b) === 0 ? fail('#DIV/0!', 'Ada pembagian dengan nol atau dengan sel kosong.') : number(a) / number(b)) });
    const sum = binary(product, { '+': (a, b) => number(a) + number(b), '-': (a, b) => number(a) - number(b) });
    const join = binary(sum, { '&': (a, b) => `${a ?? ''}${b ?? ''}` });
    const compareLevel = binary(join, compare);
    const value = compareLevel();
    if (at < parts.length) fail('#ERROR!', `Ada bagian berlebih setelah rumus: ${parts[at][1]}`);
    if (Array.isArray(value)) fail('#VALUE!', 'Rumus ini menghasilkan banyak nilai. Gunakan function seperti SUM.');
    return { value, used };
  } catch (error) {
    if (!(error instanceof FormulaError)) throw error;
    return { error: error.message, why: error.why, used };
  }
}

// Membandingkan dua rumus pada tabel asli dan pada tabel yang isinya diganti, supaya angka yang diketik langsung tidak lolos.
const changed = (rows, k, add) => rows.map((r, i) => r.map((v, c) => (typeof v === 'number' ? v * k + add * (i + 1) : i > 1 && i % k === 0 && typeof rows[1][c] === 'string' && rows[1][c] ? rows[1][c] : v)));
export function sameFormula(mine, wanted, rows) {
  if (!mine.trim().startsWith('=')) return false;
  const tables = [rows, changed(rows, 3, 7), changed(rows, 2, 11)];
  return tables.every((table) => {
    const read = (r, c) => table[r]?.[c] ?? null;
    const [a, b] = [evaluate(mine, read), evaluate(wanted, read)];
    if (a.error || b.error) return a.error === b.error;
    return typeof a.value === 'number' && typeof b.value === 'number' ? Math.abs(a.value - b.value) < 1e-6 * Math.max(1, Math.abs(b.value)) : a.value === b.value;
  });
}
export function showValue(value, format) {
  if (typeof value !== 'number') return String(value ?? '');
  if (format === 'persen') return `${(value * 100).toFixed(1).replace(/\.0$/, '').replace('.', ',')}%`;
  return String(Math.round(value * 100) / 100).replace('.', ',');
}
