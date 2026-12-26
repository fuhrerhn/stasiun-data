// Menjelaskan error Python dan PostgreSQL dalam bahasa Indonesia.
// Pesan aslinya tetap ditampilkan, karena itu yang akan ditemui di pekerjaan.

const PYTHON = {
  NameError: (t) => `Nama ${quote(t) ?? 'itu'} belum dikenal. Periksa ejaannya, atau pastikan sudah dibuat sebelum digunakan.`,
  SyntaxError: () => 'Penulisan kodenya belum lengkap. Periksa tanda kurung, titik dua, dan tanda kutip di baris itu atau baris sebelumnya.',
  IndentationError: () => 'Indentasi pada awal baris belum tepat. Isi fungsi, loop, dan if harus menjorok empat spasi.',
  TabError: () => 'Tab dan spasi tercampur. Gunakan empat spasi untuk setiap tingkat.',
  KeyError: (t) => `Kunci atau kolom ${t} tidak ditemukan. Periksa ejaan dan huruf besar kecilnya.`,
  IndexError: () => 'Urutan yang diminta melebihi panjang datanya.',
  TypeError: () => 'Jenis nilainya tidak cocok untuk operasi ini, misalnya teks dijumlahkan dengan angka.',
  ValueError: () => 'Jenis nilainya benar, tetapi isinya tidak bisa diproses.',
  AttributeError: () => 'Objek ini tidak memiliki atribut atau fungsi tersebut. Periksa jenis datanya dan ejaannya.',
  ZeroDivisionError: () => 'Ada pembagian dengan nol. Tangani kasus itu terlebih dahulu.',
  ModuleNotFoundError: (t) => `Pustaka ${quote(t) ?? 'itu'} tidak tersedia di browser. Untuk TensorFlow dan PyTorch, gunakan Google Colab.`,
  FileNotFoundError: () => 'Filenya tidak ditemukan. Buka tombol Data untuk melihat nama file yang tersedia.',
  RecursionError: () => 'Fungsi memanggil dirinya sendiri tanpa henti. Periksa syarat berhentinya.',
  RuntimeError: () => '',
};
const quote = (text) => text.match(/'([^']+)'/)?.[1];

export function explainPython({ type, text }) {
  return PYTHON[type]?.(text) ?? '';
}

const SQL = {
  '42703': () => 'Nama kolom itu tidak ada di tabel yang digunakan. Periksa ejaannya dan nama tabel di depannya.',
  '42P01': () => 'Nama tabel atau aliasnya tidak dikenal. Periksa bagian FROM dan JOIN.',
  '42601': () => 'Penulisan query belum lengkap. Periksa koma, tanda kurung, dan urutan kata kunci di sekitar baris itu.',
  '42803': () => 'Kolom di SELECT harus masuk GROUP BY, atau dibungkus fungsi seperti SUM dan COUNT.',
  '42702': () => 'Nama kolom ini ada di lebih dari satu tabel. Tulis nama tabelnya, misalnya o.order_id.',
  '42883': () => 'Fungsi ini tidak cocok dengan jenis datanya. Periksa jenis kolom yang dimasukkan.',
  '42P20': () => 'Window function tidak dapat digunakan di bagian ini. Hitung terlebih dahulu di dalam CTE, lalu saring dari luar.',
  '22012': () => 'Ada pembagian dengan nol. Gunakan NULLIF(pembagi, 0).',
  '22P02': () => 'Teks ini tidak bisa diubah menjadi jenis data yang diminta.',
};
export const explainSql = ({ code }) => SQL[code]?.() ?? '';
