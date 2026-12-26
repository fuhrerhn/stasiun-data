// Gambar kecil untuk materi.

// Setiap barang dipasangkan dengan setiap pembayaran, jadi 3 x 2 = 6 baris.
export function joinDiagram() {
  const items = [['Tas', 120], ['Dompet', 45], ['Topi', 60]];
  const payments = [['Kartu kredit', 200], ['Voucher', 25]];
  const width = 200;
  const x2 = 360;
  const itemY = (i) => 52 + i * 56;
  const payY = (i) => 80 + i * 56;
  const text = (x, y, value, extra = '') => `<text x="${x}" y="${y}" ${extra}>${value}</text>`;
  const box = (x, y, [name, value]) => `<rect x="${x}" y="${y - 20}" width="${width}" height="40" rx="8" fill="var(--card)" stroke="var(--rail)"/>
    ${text(x + 16, y + 5, name)}${text(x + width - 16, y + 5, value, 'text-anchor="end"')}`;
  const lines = items.flatMap((_, i) => payments.map((__, j) =>
    `<path d="M${width} ${itemY(i)}C${width + 72} ${itemY(i)} ${x2 - 72} ${payY(j)} ${x2} ${payY(j)}" stroke="var(--${j ? 'py' : 'sql'})" stroke-width="3" fill="none"/>`)).join('');
  return `<div class="diagram"><svg viewBox="-1 0 562 190" role="img" aria-label="Tiga barang terhubung ke dua pembayaran, menghasilkan enam pasangan">
    ${text(0, 16, '3 barang', 'font-weight="600"')}${text(x2, 16, '2 pembayaran', 'font-weight="600"')}${lines}
    ${items.map((item, i) => box(0, itemY(i), item)).join('')}${payments.map((p, i) => box(x2, payY(i), p)).join('')}</svg></div>`;
}
