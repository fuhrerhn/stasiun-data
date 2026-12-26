// Teori untuk CV, lamaran, dan tes diagnostik.
import { reading } from '../arrange-steps.js';

export const applications = [
  reading('b1', 'Membaca Lowongan dengan Teliti', `
<p>Lowongan adalah daftar petunjuk tentang apa yang dicari perusahaan. Bacalah dengan pensil di tangan, lalu bagi syaratnya menjadi tiga kelompok.</p>
<table><tr><th>Kelompok</th><th>Ciri kalimatnya</th><th>Yang kamu lakukan</th></tr><tr><td>Wajib</td><td>"Harus", "minimal", disebut paling awal</td><td>Tunjukkan buktinya di CV</td></tr><tr><td>Nilai tambah</td><td>"Diutamakan", "akan menjadi kelebihan"</td><td>Sebut jika memang punya</td></tr><tr><td>Sifat</td><td>"Teliti", "komunikatif"</td><td>Tunjukkan lewat cerita, bukan pengakuan</td></tr></table>
<h3>Kapan sebaiknya melamar</h3><p>Lamar jika sebagian besar syarat wajib sudah kamu penuhi. Tidak perlu menunggu semuanya. Kalau satu syarat selalu muncul dan belum kamu kuasai, jadikan itu bahan belajar berikutnya.</p>
<h3>Catat setiap lamaran</h3><p>Simpan nama perusahaan, posisi, tanggal kirim, tautan lowongan, dan versi CV yang dipakai. Lowongan sering dihapus setelah ditutup, padahal kamu membutuhkannya saat dipanggil wawancara.</p>`,
  { aside: `<h3>Contoh penandaan</h3><p>"<b>Minimal</b> menguasai SQL" masuk kelompok wajib. Buktinya: delapan pertanyaan bisnis Olist yang kamu jawab dengan SQL.</p><p>"<b>Diutamakan</b> pernah memakai Tableau" masuk nilai tambah. Buktinya: tautan dashboard-mu.</p>` }),

  reading('r1', 'Poin CV Berisi Tindakan dan Hasil', `
<p>Satu poin CV yang kuat menjawab tiga hal: apa yang kamu kerjakan, dengan cara apa, dan apa hasilnya.</p>
<table><tr><th>Sebelum</th><th>Sesudah</th></tr><tr><td>Bertanggung jawab atas data</td><td>Membersihkan data pesanan dengan pandas dan menulis 5 pemeriksaan kualitas yang bisa dijalankan ulang</td></tr><tr><td>Membuat dashboard</td><td>Membangun dashboard Tableau 3 halaman dan mencocokkan 5 KPI dengan hasil SQL</td></tr></table>
<p>Jika belum ada dampak bisnis, tulis ukuran pekerjaannya. Jangan menulis angka yang tidak bisa kamu jelaskan saat wawancara.</p>
<h3>Kata kerja pembuka</h3><p>Membangun, menganalisis, membersihkan, mengotomatiskan, menguji, menyusun. Hindari "membantu" dan "terlibat dalam", karena pembaca tidak tahu bagian mana yang kamu kerjakan.</p>`,
  { aside: `<h3>Periksa sebelum mengirim</h3><ul><li>Satu halaman.</li><li>Kata kunci dari lowongan muncul jika memang kamu kuasai.</li><li>Tautan GitHub dan dashboard bisa dibuka tanpa login.</li><li>Nama file: <code>CV_Nama_Posisi.pdf</code>.</li></ul>` }),
];
