# Audit versi final Stasiun Data

Tanggal: 27 Desember 2026. Status: **kandidat di laptop, belum ditayangkan.**
Situs yang tayang, database asli, spreadsheet, dan kalender belum diubah.

## Cara membuka

1. Buka PowerShell, lalu jalankan:

   ```powershell
   npm run try --prefix "C:\Users\Farhan Fitran\Documents\Projects\data-learning-platform"
   ```

2. Tunggu sampai muncul tulisan `Buka http://localhost:4310/...`. Biarkan jendelanya terbuka.
3. Buka <http://localhost:4310/#/daftar?undangan=coba-coba> di Chrome.
4. Buat akun tiruan. Contoh: nama `cobafarhan`, kata sandi `sandi-uji-123`. Jangan gunakan kata sandi aslimu.
5. Centang pernyataan kode pemulihan, lalu masuk.

Undangan berlaku satu kali. Setelah akun dibuat, masuk lewat <http://localhost:4310/#/masuk>.
Akun dan semua jawaban hilang saat PowerShell ditutup. Untuk mulai dari kosong, tutup, lalu jalankan lagi.
Internet tetap dibutuhkan, karena Python diunduh saat pertama kali digunakan.

## (a) Status setiap bagian

| Bagian | Status | Bukti |
|---|---|---|
| Sinkronisasi dua perangkat | Selesai | `tests/sync.test.js`, `tests/browser/two-devices.js` |
| Desain baru: beranda, daftar tahap, materi, latihan, tes, hasil | Selesai | potret di `docs/audit/` |
| Topik 1.1 Kerja data dan tabel | Selesai | dimainkan otomatis sampai lulus |
| Topik 2.1 Variable dan jenis nilai | Selesai | dimainkan otomatis sampai lulus |
| Topik 2.2 Memilih dengan if | Selesai | dimainkan otomatis sampai lulus |
| Topik 2.4 List dan for loop | Selesai | dimainkan otomatis sampai lulus |
| Topik 2.6 Dictionary | Selesai | dimainkan otomatis sampai lulus |
| Dua paket tes setara dan riwayat percobaan | Selesai | `tests/topics.test.js` |
| Progres lama, termasuk sesi pertama | Selesai diuji dengan data tiruan | `tests/browser/old-progress.js` |
| Materi topik lain | Sebagian: 5 dari 183 topik | topik lain bertanda "Belum tersedia" |
| Halaman Editor, Nilai, dan 266 sesi lama | Berfungsi, sebagian besar masih desain lama | `tests/browser/other-pages.js`, `every-page.js` |
| Kembali ke versi lama | Sudah dicoba di laptop | lihat bagian (c) |
| Penayangan ke Vercel | Belum | menunggu izinmu |

Potret sebelum dan sesudah: [beranda](audit/beranda.png), [materi](audit/materi.png), [latihan](audit/latihan.png).

## (b) Yang perlu kamu periksa

| No. | Lakukan | Yang seharusnya terjadi |
|---|---|---|
| 1 | Masuk, lalu lihat beranda. | Ada satu tombol utama, "Mulai topik ini", untuk topik Kerja data dan tabel. |
| 2 | Pilih **Belajar**, lalu tahap **Dasar Python**. | Topik 2.1, 2.2, 2.4, dan 2.6 bisa dibuka. Topik lain bertanda "Belum tersedia". |
| 3 | Buka topik 2.1. Pada langkah Lihat, tekan salah satu pilihan. | Gambarnya berubah, dan ada penjelasan di bagian bawah. |
| 4 | Pada langkah Coba, tekan **Jalankan kode**. Setelah itu, kerjakan bagian "Coba ubah". | Hasil muncul di bawah kode. Pertama kali bisa memakan beberapa detik. |
| 5 | Pada langkah Periksa, pilih jawaban yang salah. | Muncul "Belum tepat" beserta alasannya. Kamu bisa menjawab lagi. |
| 6 | Buka latihan "Total belanja". Tulis `print(harga)`, lalu kirim. | 0 dari 2 pemeriksaan lolos. Terlihat hasil yang diminta (54000) dan hasilmu (18000). |
| 7 | Tekan F5. | Kode yang kamu tulis masih ada. |
| 8 | Tekan ikon bulan di kanan atas. Kembali ke beranda, buka menu akun, lalu tekan **Warna**. | Mode gelap aktif. Warna berganti antara "Tenang" dan "Lebih berwarna". |
| 9 | Tekan F12, lalu Ctrl + Shift + M, dan pilih ukuran ponsel. | Isi tidak melebar ke samping. Menu berada di bawah. |
| 10 | Buka jendela penyamaran (Ctrl + Shift + N), lalu masuk dengan akun yang sama. | Jendela ini berperan sebagai perangkat kedua. Kode dari nomor 6 sudah ada di sana. |
| 11 | Kerjakan subtopik berbeda di kedua jendela, lalu muat ulang keduanya. | Kedua pekerjaan tersimpan. Tidak ada yang hilang. |

## (c) Hasil pengujian

| Pengujian | Hasil |
|---|---|
| `npm test` | 518 dari 518 lolos |
| `npm run test:browser` | 101 dari 101 langkah lolos |
| Tata letak di 11 kombinasi ukuran dan mode (laptop, 1440, 768, 820, ponsel, layar pendek, zoom 200%) | 51 dari 51 tampilan bersih di setiap kombinasi. Empat kombinasi diulang setelah perbaikan terakhir |
| Kontras warna, terang dan gelap, kedua paduan | Memenuhi WCAG AA |
| Keyboard tanpa mouse: satu subtopik dan satu latihan | Lolos |
| Memulihkan cadangan, lalu membukanya dengan data dari versi baru | Lolos: 6 halaman terbuka tanpa error |

Mode gelap di layar pendek, 820, dan zoom 200% tidak diuji. Ketiganya hanya diuji dalam mode terang.

Ditemukan dan diperbaiki selama pengujian:

- Fokus keyboard hilang setelah jawaban dikirim.
- Umpan balik kuis menampilkan tanda kode mentah.
- Kode yang panjang terpotong di langkah Coba.

Belum dijalankan:

- Ponsel dan tablet asli. Ukurannya hanya ditiru di Chrome.
- Browser selain Chrome.
- Akun aslimu di database asli.
- Kembali ke versi lama melalui Vercel. Yang sudah dicoba hanya cadangan di laptop.

## (d) Masalah yang masih ada dan keputusanmu

Masalah yang masih ada:

1. Setelah dictionary, belum ada topik baru yang dapat dipelajari.
2. Topik latihan 2.3 dan 2.5 belum tersedia. Urutannya langsung dari if ke list, lalu ke dictionary.
3. Tab versi lama yang masih terbuka dapat menimpa jawaban baru. Setelah penayangan, tutup semua tab lama.
4. Jika kamu belajar di dua perangkat pada hari yang sama, waktu belajar bisa tercatat lebih sedikit.
5. Di layar yang sangat pendek (1280 × 640), beberapa halaman perlu digulir sedikit.
6. Penjelasan lisan di akhir topik kamu nilai sendiri. Situs tidak memeriksanya.
7. Sesi lama belum dihubungkan dengan topik baru. Progres lama tetap ada, tetapi tidak dihitung sebagai topik yang lulus.
8. Kalender dan spreadsheet masih mengikuti rencana lama.

Keputusan yang menunggumu:

1. Apakah versi ini boleh ditayangkan? Struktur database tidak perlu diubah.
2. Paduan warna bawaan: "Tenang" (sekarang) atau "Lebih berwarna".
3. Apakah database asli boleh diekspor lebih dulu sebagai cadangan? Hasilnya berisi data pribadi dan disimpan di luar folder proyek.
4. Apakah riwayat perubahan kode boleh disimpan dengan Git di laptop, tanpa diunggah?
5. Apakah spreadsheet dan kalender boleh disesuaikan dengan urutan topik yang baru?

Cadangan versi lama: `C:\Users\Farhan Fitran\Stasiun Data - cadangan\2026-12-27-sebelum-versi-final.tgz`
