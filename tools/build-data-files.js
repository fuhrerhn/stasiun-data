// Membuat file CSV untuk latihan Python di public/data.
// Tabel toko diambil dari basis data latihan, jadi isi SQL dan Python selalu sama.
// Jalankan: node tools/build-data-files.js
import { PGlite, types } from '@electric-sql/pglite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { STORE_SCHEMA, TABLES } from '../src/lessons/store-database.js';

const FOLDER = new URL('../public/data/', import.meta.url);
mkdirSync(FOLDER, { recursive: true });
const save = (name, rows) => {
  writeFileSync(new URL(name, FOLDER), `${rows.map((row) => row.map((v) => v ?? '').join(',')).join('\n')}\n`);
  console.log(name, rows.length - 1, 'baris');
};

const db = await PGlite.create();
await db.exec(STORE_SCHEMA);
const asText = (v) => v;
for (const [table, columns] of Object.entries(TABLES)) {
  const { rows } = await db.query(`SELECT * FROM ${table} ORDER BY 1, 2`, [], {
    rowMode: 'array', parsers: { [types.DATE]: asText, [types.NUMERIC]: (v) => String(Number(v)) } });
  save(`${table}.csv`, [columns, ...rows]);
}

// Pesanan yang masih kotor: spasi, huruf besar kecil, tanggal dua format, duplikat, dan sel kosong.
save('orders_raw.csv', `order_id,customer,city,status,purchase_date,total,updated_at
A01,Ani,Jakarta,delivered,2024-01-05,120000,2024-01-09
A02,Budi,Bandung,Delivered,2024-01-07,85000,2024-01-11
A03,Citra,Surabaya, shipped,09/01/2024,Rp230.000,2024-01-10
A03,Citra,Surabaya,delivered,09/01/2024,Rp230.000,2024-01-14
A04,Dodi,,delivered,2024-01-12,64000,2024-01-15
A05,Eka,Jakarta,CANCELED,13/01/2024,150000,2024-01-13
A06,Fajar,Medan,delivered ,2024-01-15,,2024-01-19
A07,Gita,Bandung,delivered,2024-01-18,Rp99.500,2024-01-22
A08,Hana,,shipped,19/01/2024,175000,2024-01-20
A09,Indra,Jakarta,Delivered,2024-01-21,45000,2024-01-25
A10,Joko,Surabaya,delivered,2024-01-24,310000,2024-01-29
A10,Joko,Surabaya,shipped,2024-01-24,310000,2024-01-25
A11,Kiki,Medan,canceled,2024-01-26,88000,2024-01-26
A12,Lala,Jakarta,delivered,tidak ada,72000,2024-02-01
A13,Mira,Bandung,DELIVERED,2024-01-30,Rp1.250.000,2024-02-03
A14,Nanda,Jakarta,shipped,2024-02-02,56000,2024-02-03`.split('\n').map((line) => line.split(',')));

// Penjualan kedai kopi. Angka acaknya selalu sama karena benihnya tetap.
let seed = 20240301;
const random = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const pick = (list, weights) => {
  let point = random() * weights.reduce((a, b) => a + b, 0);
  return list[weights.findIndex((w) => { point -= w; return point < 0; })];
};
const MENU = [['Kopi Susu', 'Kopi', 22000, 34], ['Americano', 'Kopi', 18000, 20], ['Cappuccino', 'Kopi', 25000, 14],
  ['Teh Tarik', 'Teh', 17000, 12], ['Matcha Latte', 'Teh', 28000, 9], ['Croissant', 'Makanan', 24000, 7], ['Roti Bakar', 'Makanan', 20000, 4]];
const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const HOUR_WEIGHTS = [7, 14, 11, 6, 5, 9, 8, 5, 6, 9, 10, 6, 3, 1];
const sales = [];
for (let day = 0; sales.length < 237; day++) {
  const date = new Date(Date.UTC(2024, 2, 1 + (day % 28)));
  const weekend = [0, 6].includes(date.getUTCDay());
  const count = Math.round((weekend ? 11 : 7) + random() * 3);
  for (let i = 0; i < count && sales.length < 237; i++) {
    const item = pick(MENU, MENU.map((m) => m[3]));
    sales.push([`T${String(sales.length + 1).padStart(4, '0')}`, date.toISOString().slice(0, 10), pick(HOURS, HOUR_WEIGHTS),
      pick(['Keputih', 'Gubeng', 'Darmo'], [5, 3, 2]), item[0], item[1], pick([1, 2, 3, 4], [60, 27, 9, 4]), item[2],
      random() < 0.05 ? '' : pick(['QRIS', 'Kartu', 'Tunai'], [6, 2, 2])]);
  }
}
sales[100][6] = 120;                                   // Salah ketik jumlah.
[30, 88, 190].forEach((i) => sales.push([...sales[i]])); // Baris yang tercatat dua kali.
save('coffee_sales.csv', [['transaction_id', 'date', 'hour', 'store', 'product', 'category', 'quantity', 'unit_price', 'payment'], ...sales]);
await db.close();
