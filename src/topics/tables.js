// Tabel latihan SQL. Satu sumber untuk tampilan di layar dan isi database.
export const table = (name, cols, rows) => ({ name, cols: Object.keys(cols), types: Object.values(cols), rows });

const literal = (value) => (value === null ? 'NULL' : typeof value === 'number' ? String(value) : `'${String(value).replaceAll("'", "''")}'`);
export const withRows = (tables, rows = {}) => tables.map((t) => (rows[t.name] ? { ...t, rows: rows[t.name] } : t));
export const toSql = (tables) => tables.map((t) => `CREATE TABLE ${t.name} (${t.cols.map((c, i) => `${c} ${t.types[i]}`).join(', ')});${
  t.rows.length ? `\nINSERT INTO ${t.name} VALUES ${t.rows.map((r) => `(${r.map(literal).join(', ')})`).join(', ')};` : ''}`).join('\n');
export const asGrid = (t) => ({ cols: t.cols, nums: t.types.map((type) => /int|numeric/.test(type)), rows: t.rows });

// Nol di belakang koma yang terlalu panjang dibuang: 45000.0000000000000000 menjadi 45000.
const tidy = (value, isNumber) => (isNumber && /\.\d{5,}$/.test(String(value)) ? String(value).replace(/\.?0+$/, '') : value);
export const resultGrid = ({ columns, rows }) => ({ cols: columns.map((c) => c.name), nums: columns.map((c) => c.isNumber), rows: rows.map((r) => r.map((v, i) => tidy(v, columns[i].isNumber))) });

// ORDER BY di luar kurung menentukan urutan baris. ORDER BY di dalam OVER atau subquery tidak.
export function isOrdered(sql) {
  let text = sql.replace(/--.*$/gm, '').replace(/'[^']*'/g, "''");
  for (let before = ''; before !== text;) { before = text; text = text.replace(/\([^()]*\)/g, ' '); }
  return /\border\s+by\b/i.test(text);
}
export function sameGrid(a, b, ordered) {
  if (a.cols.join().toLowerCase() !== b.cols.join().toLowerCase() || a.rows.length !== b.rows.length) return false;
  const lines = (grid) => { const list = grid.rows.map((r) => JSON.stringify(r.map((v) => (v === null ? null : String(v))))); return ordered ? list : list.sort(); };
  return lines(a).join('\n') === lines(b).join('\n');
}
