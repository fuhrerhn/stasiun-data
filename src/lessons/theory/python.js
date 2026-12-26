// Teori Python dari dasar, untuk sesi Mengolah Data CSV dengan Python.
import { reading } from '../arrange-steps.js';
import { example, mistake } from '../code-example.js';

export default [
  reading('b1', 'Variabel dan Jenis Data', `
<p>Variabel adalah nama untuk sebuah nilai. Bayangkan kotak berlabel: labelnya <code>harga</code>, isinya 15000. Saat kamu menulis <code>harga</code>, Python mengambil isinya.</p>
<p>Setiap nilai punya jenis, dan jenis menentukan apa yang bisa dilakukan. Dua angka bisa dijumlahkan. Dua teks hanya disambung.</p>
${example('variabel', 'python', `
# teks, ditulis di antara tanda kutip
nama_barang = "Kopi Susu"
harga = 22000               # bilangan bulat
# bilangan pecahan, memakai titik
berat_kg = 0.25
tersedia = True             # hanya True atau False

total = harga * 3
print(nama_barang, total)

# Angka di dalam tanda kutip dianggap teks, jadi hanya disambung
print("5" + "5")
print(5 + 5)
`)}
<p>Tanda <code>=</code> berarti "simpan ke", bukan "sama dengan". Untuk membandingkan dua nilai, pakai <code>==</code>.</p>
${mistake('Angka dari file atau formulir hampir selalu datang sebagai teks. Ubah dulu dengan <code>int("22000")</code> sebelum dihitung.')}`,
  { aside: `<h3>Empat jenis yang paling sering dipakai</h3><table><tr><th>Jenis</th><th>Contoh</th><th>Dipakai untuk</th></tr><tr><td><code>str</code></td><td>"Jakarta"</td><td>Nama, kota, kode</td></tr><tr><td><code>int</code></td><td>22000</td><td>Jumlah, harga bulat</td></tr><tr><td><code>float</code></td><td>0.25</td><td>Berat, rata-rata</td></tr><tr><td><code>bool</code></td><td>True</td><td>Ya atau tidak</td></tr></table><p class="secondary">Tulis <code>type(harga)</code> untuk melihat jenis sebuah nilai.</p>`,
    links: [['Pengenalan Python, dokumentasi resmi', 'https://docs.python.org/3/tutorial/introduction.html']] }),

  reading('b2', 'List dan Perulangan', `
<p>List menyimpan banyak nilai secara berurutan, seperti daftar belanja. Kalau ada seribu harga, kamu cukup menulis satu list, bukan seribu variabel.</p>
<p>Perulangan <code>for</code> mengambil isi list satu per satu dan menjalankan perintah yang sama untuk setiap isinya.</p>
${example('perulangan', 'python', `
daftar_harga = [15000, 20000, 5000]

total = 0
for harga in daftar_harga:
    # tambahkan harga ini ke total
    total = total + harga
    print("Harga", harga, "total sementara", total)

print("Total akhir:", total)
print("Banyaknya:", len(daftar_harga))
print("Harga pertama:", daftar_harga[0])
`)}
<p>Baris yang menjorok adalah isi perulangan. Baris yang kembali rata kiri baru berjalan setelah semua putaran selesai.</p>
<h3>Mengapa total dimulai dari 0</h3><p>Setiap putaran menambah nilai ke <code>total</code> yang lama. Kalau <code>total = 0</code> ditulis di dalam perulangan, nilainya kembali ke nol di setiap putaran.</p>
${mistake('Hitungan posisi dimulai dari 0. Isi pertama adalah <code>daftar_harga[0]</code>, bukan <code>daftar_harga[1]</code>.')}`,
  { aside: `<h3>Isi total di setiap putaran</h3><table><tr><th>Putaran</th><th>harga</th><th>total</th></tr><tr><td>Sebelum mulai</td><td></td><td>0</td></tr><tr><td>1</td><td>15000</td><td>15000</td></tr><tr><td>2</td><td>20000</td><td>35000</td></tr><tr><td>3</td><td>5000</td><td>40000</td></tr></table><p class="secondary">Kalau bingung, buat tabel seperti ini di kertas. Cara ini juga dipakai programmer berpengalaman.</p>` }),

  reading('b3', 'Memilih dengan if', `
<p><code>if</code> menjalankan perintah hanya jika syaratnya benar. Di pekerjaan data, <code>if</code> dipakai untuk menyaring baris dan memberi label.</p>
${example('percabangan', 'python', `
daftar_belanja = [60000, 35000, 120000]

for belanja in daftar_belanja:
    if belanja >= 100000:
        label = "besar"
    elif belanja >= 50000:
        label = "sedang"
    else:
        label = "kecil"
    print(belanja, label)
`)}
<p>Python memeriksa dari atas dan berhenti di syarat pertama yang benar. Karena itu, syarat yang paling ketat ditulis lebih dulu.</p>
<h3>Menggabungkan syarat</h3><p>Pakai <code>and</code> jika keduanya harus benar, dan <code>or</code> jika cukup salah satu. Pakai <code>not</code> untuk membalik.</p>
${mistake('Kata "minimal 50000" berarti 50000 ikut masuk, jadi tandanya <code>&gt;=</code>. Kata "di atas 50000" berarti <code>&gt;</code>.')}`,
  { aside: `<h3>Tanda pembanding</h3><table><tr><th>Tanda</th><th>Arti</th></tr><tr><td><code>==</code></td><td>Sama dengan</td></tr><tr><td><code>!=</code></td><td>Tidak sama dengan</td></tr><tr><td><code>&gt;=</code></td><td>Minimal</td></tr><tr><td><code>&lt;=</code></td><td>Maksimal</td></tr><tr><td><code>in</code></td><td>Ada di dalam, misalnya <code>"a" in "data"</code></td></tr></table>` }),

  reading('r1', 'Mengelompokkan dengan Dictionary', `
<p>Dictionary menyimpan pasangan kunci dan nilai, seperti kamus: kamu mencari sebuah kata, lalu mendapat artinya. Di sini kuncinya nama barang dan nilainya jumlah stok.</p>
<p>Banyak pekerjaan data punya bentuk yang sama: kumpulkan baris per kelompok, lalu jumlahkan. Dictionary cocok untuk itu.</p>
${example('stok-barang', 'python', `
# Barang yang masuk hari ini: nama dan jumlahnya
barang_masuk = [("pena", 3), ("buku", 2), ("pena", 5)]

# Mulai dari catatan stok yang masih kosong
stok = {}

for nama, jumlah in barang_masuk:
    # 0 jika barang ini baru pertama muncul
    stok_lama = stok.get(nama, 0)
    # simpan jumlah yang baru
    stok[nama] = stok_lama + jumlah

print(stok)
print("Stok pena:", stok["pena"])
`)}
<p><code>stok.get(nama, 0)</code> artinya: ambil angka yang sudah tersimpan, atau pakai 0 kalau nama itu belum ada.</p>
${mistake('Menulis <code>stok["spidol"]</code> saat "spidol" belum ada memunculkan <code>KeyError</code>. Itulah alasan <code>get</code> dipakai.')}`,
  { aside: `<h3>Isi stok di setiap putaran</h3><table><tr><th>Barang</th><th>Stok lama</th><th>Isi stok setelahnya</th></tr><tr><td>pena, 3</td><td>0</td><td>pena 3</td></tr><tr><td>buku, 2</td><td>0</td><td>pena 3, buku 2</td></tr><tr><td>pena, 5</td><td>3</td><td>pena 8, buku 2</td></tr></table>`,
    links: [['Dictionary, dokumentasi Python', 'https://docs.python.org/3/tutorial/datastructures.html#dictionaries']] }),

  reading('b4', 'Membuat Fungsi Sendiri', `
<p>Fungsi adalah sekumpulan perintah yang diberi nama. Tulis sekali, lalu pakai berkali-kali dengan bahan yang berbeda. Mirip resep: bahannya boleh berganti, langkahnya tetap.</p>
${example('fungsi', 'python', `
def hitung_total(harga, jumlah):
    """Kembalikan total harga untuk satu barang."""
    total = harga * jumlah
    return total

# Panggil fungsi dengan bahan yang berbeda
belanja_ani = hitung_total(15000, 2)
belanja_budi = hitung_total(20000, 1)

print(belanja_ani)
print(belanja_ani + belanja_budi)
`)}
<ul><li><code>harga</code> dan <code>jumlah</code> disebut parameter, yaitu bahan yang diterima fungsi.</li><li><code>return</code> mengirim hasil keluar supaya bisa disimpan atau dihitung lagi.</li></ul>
<h3>Beda return dan print</h3><p><code>print</code> hanya menampilkan tulisan di layar. <code>return</code> memberikan nilainya. Semua soal di sini memeriksa nilai dari <code>return</code>.</p>
${mistake('Menaruh <code>return</code> di dalam perulangan membuat fungsi berhenti di putaran pertama. Sejajarkan <code>return</code> dengan <code>for</code>, bukan dengan isinya.')}`,
  { aside: `<h3>Cara mengerjakan soal fungsi</h3><ol><li>Baca contoh masukan dan hasilnya.</li><li>Tulis langkahnya sebagai komentar.</li><li>Isi satu langkah, lalu tekan Jalankan.</li><li>Pakai <code>print</code> untuk melihat isi variabel di tengah jalan.</li><li>Kirim jika hasilnya sudah cocok.</li></ol>`,
    links: [['Membuat fungsi, dokumentasi Python', 'https://docs.python.org/3/tutorial/controlflow.html#defining-functions']] }),

  reading('r2', 'Data Kotor dan Error', `
<p>Data dari dunia nyata jarang rapi. Harga bisa tertulis <code>"Rp1.500.000"</code>, dan sebagian sel bisa kosong. Kalau langsung diubah menjadi angka, Python berhenti dengan error.</p>
${example('error-angka', 'python', `
print(int("20000"))     # berhasil
# gagal, karena ada huruf dan titik
print(int("Rp20.000"))
`)}
<p>Bersihkan teksnya dulu. Untuk isi yang memang tidak bisa dibaca, siapkan rencana cadangan dengan <code>try</code> dan <code>except</code>.</p>
${example('coba-ubah-angka', 'python', `
def ubah_ke_angka(teks):
    bersih = teks.replace("Rp", "").replace(".", "")
    try:
        return int(bersih)      # coba ubah menjadi angka
    except ValueError:
        return None             # tandai "tidak diketahui"

print(ubah_ke_angka("Rp20.000"))
print(ubah_ke_angka("belum diisi"))
`)}
<h3>Kosong berbeda dengan nol</h3><p><code>None</code> berarti datanya tidak diketahui. Nol berarti pelanggan memang tidak belanja. Kalau sel kosong diubah menjadi 0, rata-ratanya ikut turun.</p>
${mistake('<code>except:</code> tanpa nama error ikut menelan salah ketik di kodemu sendiri. Selalu sebutkan jenisnya, misalnya <code>except ValueError</code>.')}`,
  { aside: `<h3>Rata-rata dari 50, 70, dan satu sel kosong</h3><table><tr><th>Cara</th><th>Perhitungan</th><th>Hasil</th></tr><tr><td>Sel kosong dilewati</td><td>(50 + 70) / 2</td><td><b>60</b></td></tr><tr><td>Sel kosong menjadi 0</td><td>(50 + 70 + 0) / 3</td><td><b>40</b></td></tr></table><h3>Membaca pesan error</h3><p>Lihat baris terakhirnya dulu. Kata sebelum titik dua adalah jenis error, dan sesudahnya adalah penyebabnya.</p>`,
    links: [['Menangani error, dokumentasi Python', 'https://docs.python.org/3/tutorial/errors.html#handling-exceptions']] }),

  reading('b5', 'Membaca File CSV', `
<p>CSV adalah file teks berisi tabel. Satu baris teks berarti satu baris tabel, dan koma memisahkan kolomnya. Baris pertama biasanya berisi nama kolom.</p>
${example('baca-csv', 'python', `
import csv
import io

isi_file = """nama,kota,belanja
Ani,Jakarta,60000
Budi,Bandung,35000
"""

# io.StringIO membuat teks bisa dibaca seperti file
pembaca = csv.DictReader(io.StringIO(isi_file))

for baris in pembaca:
    print(baris["nama"], "tinggal di", baris["kota"])
    jenis = type(baris["belanja"]).__name__
    print("   jenis isi kolom belanja:", jenis)
`)}
<p><code>DictReader</code> mengubah setiap baris menjadi dictionary. Kuncinya nama kolom, jadi kamu cukup menulis <code>baris["kota"]</code> tanpa menghitung posisi kolom.</p>
<h3>Untuk file sungguhan</h3><p>Ganti <code>io.StringIO(isi_file)</code> dengan <code>open("penjualan.csv", newline="", encoding="utf-8")</code>. Sisanya sama.</p>
${mistake('Semua isi CSV dibaca sebagai teks, termasuk angka. Itu sebabnya jenis kolom belanja di atas adalah <code>str</code>.')}`,
  { aside: `<h3>Dari teks menjadi dictionary</h3><table><tr><th>Baris di file</th><th>Hasil DictReader</th></tr><tr><td><code>Ani,Jakarta,60000</code></td><td>nama: Ani<br>kota: Jakarta<br>belanja: "60000"</td></tr></table>`,
    links: [['Modul csv, dokumentasi Python', 'https://docs.python.org/3/library/csv.html']] }),
];
