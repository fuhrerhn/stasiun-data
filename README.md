# Stasiun Data

Tempat belajar data dalam satu situs: materi, latihan Python dan SQL yang dinilai otomatis, nilai, jadwal, dan jam belajar. Progres tersimpan di database, jadi bisa dilanjutkan dari laptop, ponsel, atau tablet.

## Isi

- 6 jalur, 266 sesi. Rencana Lengkap memuat semua sesi menurut tanggal, lima jalur lain memuat bagiannya.
- Dua puluh sesi pertama punya materi panjang yang disusun satu per satu. Sesi sesudahnya memakai susunan yang sama: tujuan, dasar teori, contoh yang bisa dijalankan, teori lanjutan untuk sesi konsep, soal yang dinilai otomatis, praktik mandiri, dan uraian.
- Isi setiap sesi 75% sampai 125% dari jam di jadwal, dan ini diperiksa oleh pengujian.
- PyTorch, Docker, FastAPI, dan MLflow tidak bisa berjalan di browser. Soalnya melatih logikanya, dan praktiknya dikerjakan di luar situs.
- Python berjalan di browser lewat Pyodide, SQL lewat PostgreSQL versi browser (PGlite). Tidak ada server kode dan tidak ada biaya langganan.
- Akun hanya bisa dibuat dengan undangan.

## Menjalankan di laptop

```
npm install
npm run try            # aplikasi lengkap dengan database tiruan, alamatnya tampil di layar
npm run dev            # pengembangan, terhubung ke database asli
npm test               # aturan nilai, semua kunci SQL dan Python, akun, dan akses data
npm run test:browser   # alur lengkap di Chrome
```

Untuk memeriksa sebagian sesi saja, isi `SESI` dengan pola id-nya, misalnya `SESI=^m17 npm test`.

## Susunan folder

| Folder | Isi |
|---|---|
| `src/main.js` | Titik awal dan daftar halaman |
| `src/pages` | Satu file untuk setiap halaman. Langkah sesi ada di `pages/session` |
| `src/components` | Peta rel, karakter, kop, editor kode, dialog |
| `src/core` | Login, penyimpanan, penilaian, jadwal, penghitung waktu |
| `src/lessons` | Bank soal, daftar sesi, dan penyusun langkah |
| `src/lessons/data-analyst`, `statistics` | Dua puluh sesi pertama |
| `src/lessons/theory` | Teori. `going-deeper.js` berisi halaman lanjutan sesi konsep |
| `src/lessons/primers` | Dasar, istilah, langkah praktik, dan soal cek untuk sesi lain |
| `src/lessons/practice` | Contoh dan soal otomatis untuk sesi lain, termasuk SQL mingguan |
| `src/workers` | Mesin Python dan SQL |
| `supabase` | Skema database dan fungsi server untuk akun |
| `api` | Penjaga harian supaya database gratis tidak dijeda |
| `tests` | Pengujian |
| `tools` | Pembuat daftar sesi dan file CSV latihan |

## Mengubah materi

1. Cari id sesinya di `src/lessons/catalog.json`, misalnya `m17-s1`.
2. Teori singkat ada di `primers`, teori lanjutan di `theory/going-deeper.js`, contoh dan soal di `practice`. Semuanya memakai id sesi sebagai kunci.
3. Jika contoh kode berubah, jalankan `node tools/build-example-results.js`. Baris contoh paling panjang 68 karakter.
4. Jalankan `npm test`. Pengujian memastikan setiap kunci lolos dan kode awal belum lolos.

Daftar sesi dan jadwal berasal dari file roadmap. Setelah roadmap berubah, jalankan `python tools/build_catalog.py`.

Jenis langkah: `read`, `quiz`, `python`, `sql`, `essay`, `external`, dan `adaptive`.

## Aturan nilai

| Cara menjawab | Nilai |
|---|---|
| Benar tanpa bantuan | 100 |
| Benar setelah membuka petunjuk | Maksimal 80 |
| Benar setelah melihat solusi | Maksimal 40 |
| Uraian | Dinilai sendiri: 0, 50, atau 100 |

Nilai sesi adalah rata-rata semua soalnya. Mengulang soal hanya bisa menaikkan nilai.

## Keamanan

- Setiap akun hanya bisa membaca dan mengubah datanya sendiri. Aturannya ada di `supabase/migrations` dan diuji di `tests/server.test.js`.
- Kunci di `src/core/config.js` adalah kunci publik. Kunci rahasia hanya ada di server Supabase.
- `tools/private` berisi jadwal pribadi dan tidak ikut Git maupun Vercel.

## Kredit

- Gagasan soal yang mengikuti kemampuan berasal dari Moogle Practice, proyek tim STACK 2026. Kodenya ditulis ulang.
- Bentuk tabel latihan mengikuti dataset Olist (Kaggle, CC BY-NC-SA 4.0). Bentuk tabel transaksi mengikuti PaySim. Seluruh datanya buatan, termasuk `public/data/transactions.csv` dari `tools/build_transactions.py`.
- Ikon dari Lucide, huruf Overpass dari Red Hat.
