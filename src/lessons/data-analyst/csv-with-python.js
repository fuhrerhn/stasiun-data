// Sesi 1: Pengolahan Data CSV dengan Python.
// "code" menjaga garis miring terbalik di kode Python tetap apa adanya.
import { arrangeSteps } from '../arrange-steps.js';
import theory from '../theory/python.js';
const code = String.raw;

const TRANSACTIONS = `data = [
    {"pelanggan": "Ani",   "harga": 15000, "jumlah": 2},
    {"pelanggan": "Budi",  "harga": 20000, "jumlah": 1},
    {"pelanggan": "Ani",   "harga": 5000,  "jumlah": 4},
    {"pelanggan": "Citra", "harga": 12000, "jumlah": 3},
    {"pelanggan": "Budi",  "harga": 7500,  "jumlah": 2},
    {"pelanggan": "Ani",   "harga": 10000, "jumlah": 1},
]
`;
const CSV = `csv_teks = """pelanggan,jumlah
Ani,Rp50.000
Budi,20000
Ani,Rp1.500.000
Citra,
Budi,abc
Dodi,Rp75.000
"""
`;
const TO_NUMBER = `def ke_angka(teks):
    if teks is None:
        return None
    bersih = teks.lower().replace("rp", "").replace(".", "").strip()
    try:
        return int(bersih)
    except ValueError:
        return None
`;
const READ_CSV = `import csv, io

def baca_transaksi(teks):
    sah, gagal = [], 0
    for baris in csv.DictReader(io.StringIO(teks)):
        n = ke_angka(baris["jumlah"])
        if n is None:
            gagal += 1
        else:
            sah.append({"pelanggan": baris["pelanggan"], "jumlah": n})
    return sah, gagal
`;

const exercises = [
  {
    id: 'q1', type: 'quiz', title: 'Nilai Cadangan pada get',
    question: 'Apa hasil dari <code>{"a": 1}.get("b", 0)</code>?',
    options: ['KeyError', 'None', '0', '"b"'], answer: 2,
    why: 'Kunci "b" tidak ada, jadi <code>get</code> mengembalikan nilai cadangan, yaitu 0. Tanpa nilai cadangan, hasilnya <code>None</code>.',
  },
  {
    id: 'c1', type: 'python', title: 'Total Belanja per Pelanggan',
    body: `<p>Lengkapi <code>total_per_pelanggan(data)</code>. Fungsi ini mengembalikan dictionary berisi total belanja setiap pelanggan.</p>
<p>Total satu baris adalah <code>harga × jumlah</code>. Untuk data di editor, Ani seharusnya mendapat 60000.</p>`,
    starter: `${TRANSACTIONS}
def total_per_pelanggan(data):
    total = {}
    # Tulis kodemu di sini

    return total


print(total_per_pelanggan(data))
`,
    setup: TRANSACTIONS.replace('data =', 'DATA ='),
    tests: [
      ['Data contoh', 'total_per_pelanggan(DATA)', "{'Ani': 60000, 'Budi': 35000, 'Citra': 36000}"],
      ['Data kosong', 'total_per_pelanggan([])', '{}'],
      ['Satu transaksi', "total_per_pelanggan([{'pelanggan': 'Eka', 'harga': 700, 'jumlah': 3}])", "{'Eka': 2100}"],
    ],
    hints: ['Di dalam loop, simpan nama pelanggan dulu: <code>nama = t["pelanggan"]</code>.',
      'Tambahkan ke nilai lama: <code>total[nama] = total.get(nama, 0) + ...</code>. Jika total Ani menjadi 10000, berarti nilai lamanya tertimpa.'],
    solution: `def total_per_pelanggan(data):
    total = {}
    for t in data:
        nama = t["pelanggan"]
        total[nama] = total.get(nama, 0) + t["harga"] * t["jumlah"]
    return total
`,
  },
  {
    id: 'c2', type: 'python', title: 'Pelanggan dengan Belanja Terbesar',
    body: `<p>Lengkapi <code>pelanggan_besar(total, batas)</code>. Kembalikan list nama pelanggan yang totalnya <strong>minimal</strong> <code>batas</code>, urut dari total terbesar.</p>`,
    starter: `def pelanggan_besar(total, batas):
    # Tulis kodemu di sini
    return []


print(pelanggan_besar({"Ani": 60000, "Budi": 35000, "Citra": 36000}, 36000))
`,
    tests: [
      ['Nilai yang sama dengan batas ikut masuk', "pelanggan_besar({'Ani': 60000, 'Budi': 35000, 'Citra': 36000}, 36000)", "['Ani', 'Citra']"],
      ['Urut dari yang terbesar', "pelanggan_besar({'A': 1, 'B': 3, 'C': 2}, 0)", "['B', 'C', 'A']"],
      ['Tidak ada yang memenuhi', "pelanggan_besar({'A': 1}, 5)", '[]'],
    ],
    hints: ['Kata "minimal" berarti nilai yang sama dengan batas ikut masuk. Pakai <code>&gt;=</code>.',
      '<code>sorted(nama_nama, key=..., reverse=True)</code> bisa mengurutkan nama berdasarkan totalnya.'],
    solution: `def pelanggan_besar(total, batas):
    lolos = [nama for nama, n in total.items() if n >= batas]
    return sorted(lolos, key=lambda nama: total[nama], reverse=True)
`,
  },
  {
    id: 'c3', type: 'python', title: 'Mengubah Teks Rupiah Menjadi Angka',
    body: `<p>Lengkapi <code>ke_angka(teks)</code>. <code>"Rp1.500.000"</code> menjadi <code>1500000</code>.</p>
<p>Jika teksnya kosong, <code>None</code>, atau bukan angka, kembalikan <code>None</code>.</p>`,
    starter: `def ke_angka(teks):
    # Tulis kodemu di sini
    return None


print(ke_angka("Rp1.500.000"))
`,
    tests: [
      ['Rp1.500.000', 'ke_angka("Rp1.500.000")', '1500000'],
      ['Spasi dan huruf kecil', 'ke_angka(" rp 20.000 ")', '20000'],
      ['Angka tanpa Rp', 'ke_angka("20000")', '20000'],
      ['Teks kosong', 'ke_angka("")', 'None'],
      ['None', 'ke_angka(None)', 'None'],
      ['Bukan angka', 'ke_angka("abc")', 'None'],
    ],
    hints: ['Periksa <code>None</code> lebih dulu, karena <code>None.lower()</code> akan error.',
      'Bersihkan dengan <code>teks.lower().replace("rp", "").replace(".", "").strip()</code>, lalu bungkus <code>int()</code> dengan <code>try</code> dan <code>except ValueError</code>.'],
    solution: TO_NUMBER,
  },
  {
    id: 'c4', type: 'python', title: 'Memisahkan Baris yang Rusak',
    body: `<p>Lengkapi <code>baca_transaksi(teks)</code>. Fungsi ini mengembalikan dua hal: list baris yang sah, dan <strong>jumlah</strong> baris yang gagal dibaca.</p>
<p>Satu baris sah berbentuk <code>{"pelanggan": "Ani", "jumlah": 50000}</code>. Fungsi <code>ke_angka</code> dari soal sebelumnya sudah tersedia.</p>`,
    starter: `import csv, io

${CSV}
def baca_transaksi(teks):
    sah, gagal = [], 0
    # Tulis kodemu di sini

    return sah, gagal


print(baca_transaksi(csv_teks))
`,
    setup: TO_NUMBER + CSV.replace('csv_teks =', 'CSV ='),
    tests: [
      ['Empat baris sah dan dua gagal', '(len(baca_transaksi(CSV)[0]), baca_transaksi(CSV)[1])', '(4, 2)'],
      ['Jumlah sudah berupa angka', 'baca_transaksi(CSV)[0][2]', "{'pelanggan': 'Ani', 'jumlah': 1500000}"],
      ['Hanya ada judul kolom', code`baca_transaksi("pelanggan,jumlah\n")`, '([], 0)'],
    ],
    hints: ['<code>csv.DictReader</code> membutuhkan objek file, jadi bungkus teksnya: <code>csv.DictReader(io.StringIO(teks))</code>. Setiap putaran memberi satu dictionary.',
      'Hitung angkanya dulu dengan <code>ke_angka(baris["jumlah"])</code>. Jika hasilnya <code>None</code>, tambah <code>gagal</code>. Jika tidak, masukkan ke <code>sah</code>.'],
    solution: READ_CSV,
  },
  {
    id: 'c5', type: 'python', title: 'Ringkasan dari File sampai Hasil',
    body: `<p>Gabungkan semuanya. Lengkapi <code>ringkas(teks)</code> yang mengembalikan total per pelanggan dari baris yang sah saja.</p>
<p>Fungsi <code>baca_transaksi</code> sudah tersedia.</p>`,
    starter: `def ringkas(teks):
    # Tulis kodemu di sini
    return {}


${CSV}
print(ringkas(csv_teks))
`,
    setup: TO_NUMBER + READ_CSV + CSV.replace('csv_teks =', 'CSV ='),
    tests: [
      ['Data dengan baris rusak', 'ringkas(CSV)', "{'Ani': 1550000, 'Budi': 20000, 'Dodi': 75000}"],
      ['Semua baris rusak', code`ringkas("pelanggan,jumlah\nAni,\n")`, '{}'],
    ],
    hints: ['Ambil hasil pertama saja: <code>sah, _ = baca_transaksi(teks)</code>.', 'Setelah itu polanya sama dengan soal Total Belanja per Pelanggan.'],
    solution: `def ringkas(teks):
    sah, _ = baca_transaksi(teks)
    total = {}
    for baris in sah:
        nama = baris["pelanggan"]
        total[nama] = total.get(nama, 0) + baris["jumlah"]
    return total
`,
  },
  {
    id: 'q2', type: 'quiz', title: 'Melaporkan Baris yang Dibuang',
    question: 'Dua dari enam baris tidak punya angka. Apa yang sebaiknya kamu laporkan?',
    options: ['Total saja, karena baris yang rusak sudah dibuang', 'Total, ditambah keterangan bahwa 2 dari 6 baris dibuang beserta alasannya', 'Total setelah baris yang rusak diisi 0', 'Belum melaporkan apa pun sampai semua data bersih'], answer: 1,
    why: 'Tanpa keterangan, pembaca mengira datanya lengkap. Sebutkan berapa baris yang dibuang dan alasannya.',
  },
  {
    id: 'q3', type: 'quiz', title: 'Bahaya except Tanpa Nama',
    question: 'Mengapa <code>except:</code> tanpa nama error sebaiknya dihindari?',
    options: ['Programnya menjadi lambat', 'Tidak bisa dipakai di dalam loop', 'Menyembunyikan kesalahan lain, termasuk salah ketik', 'Python 3 melarangnya'], answer: 2,
    why: 'Salah ketik nama variabel memunculkan <code>NameError</code>. <code>except:</code> tanpa nama ikut menangkapnya, lalu kamu mengira datanya yang rusak.',
  },
  { id: 'a1', type: 'adaptive', title: 'Latihan Dasar Python', bank: 'python-basics', count: 4 },
];

export default arrangeSteps([theory, exercises], `
  b1 b2 b3 r1 q1
  b4 c1 c2
  r2 c3 q3
  b5 c4 c5 q2
  a1
`);
