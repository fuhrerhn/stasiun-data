// Latihan pendamping sertifikasi Python freeCodeCamp (f1 sampai f12).
// Soalnya melatih konsep yang sama, tetapi bukan proyek sertifikasinya.
import { codeTask, demo, task } from './task.js';

export default {
  'f1': {
    demo: demo('class-kopi', `
class Kopi:
    def __init__(self, nama, harga):   # jalan saat object dibuat
        self.nama = nama
        self.harga = harga

    def diskon(self, persen):
        return self.harga * (100 - persen) / 100

latte = Kopi("Latte", 30_000)
americano = Kopi("Americano", 22_000)
print(latte.nama, latte.diskon(10))
print(americano.nama, americano.diskon(10))
`, 'Satu class menghasilkan dua object dengan data yang terpisah. Di dalam <code>latte.diskon(10)</code>, kata <code>self</code> berarti latte.'),
    tasks: [
      codeTask('c1', 'Class Rekening', '<p>Buat class <code>Rekening</code> dengan saldo awal 0.</p><ul><li><code>setor(jumlah)</code> menambah saldo.</li><li><code>tarik(jumlah)</code> mengurangi saldo dan mengembalikan <code>True</code>. Jika saldonya kurang, saldo tetap dan hasilnya <code>False</code>.</li></ul>', `
class Rekening:
    def __init__(self):
        self.saldo = 0

    # Tulis method setor dan tarik di sini


rekening = Rekening()
print(rekening.saldo)
`, [['Setor', '(lambda r: (r.setor(100), r.saldo)[1])(Rekening())', '100'], ['Tarik berhasil', '(lambda r: (r.setor(100), r.tarik(40), r.saldo)[1:])(Rekening())', '(True, 60)'], ['Saldo kurang', '(lambda r: (r.tarik(1), r.saldo))(Rekening())', '(False, 0)']],
        ['Setiap method menerima <code>self</code> sebagai masukan pertama.', 'Di <code>tarik</code>, periksa <code>if jumlah &gt; self.saldo: return False</code> lebih dulu.'], `
class Rekening:
    def __init__(self):
        self.saldo = 0

    def setor(self, jumlah):
        self.saldo = self.saldo + jumlah

    def tarik(self, jumlah):
        if jumlah > self.saldo:
            return False
        self.saldo = self.saldo - jumlah
        return True
`),
      { id: 'a1', type: 'adaptive', title: 'Ulangan Dasar Python', bank: 'python-basics', count: 4 },
    ],
  },
  'f2': {
    demo: demo('hitung-kata', `
kalimat = "kopi susu kopi hitam kopi"

jumlah = {}
for kata in kalimat.split():
    jumlah[kata] = jumlah.get(kata, 0) + 1   # 0 jika belum ada

print(jumlah)
print("Paling sering:", max(jumlah, key=jumlah.get))
`, '<code>get(kata, 0)</code> memberi 0 untuk kata yang baru pertama muncul, jadi tidak perlu <code>if</code> tambahan. Pola ini akan sering kamu pakai.'),
    tasks: [
      task('c1', 'Kelompokkan Menurut Huruf Pertama', 'Kembalikan dictionary huruf pertama → daftar kata yang diawali huruf itu.',
        'kelompokkan(kata)', 'kelompokkan(["apel", "anggur", "jeruk"])',
        [['Dua kelompok', 'kelompokkan(["apel", "anggur", "jeruk"])', "{'a': ['apel', 'anggur'], 'j': ['jeruk']}"], ['Kosong', 'kelompokkan([])', '{}']],
        ['<code>hasil.setdefault(huruf, [])</code> membuat daftar kosong jika kuncinya belum ada.'], `
hasil = {}
for isi in kata:
    hasil.setdefault(isi[0], []).append(isi)
return hasil`),
      codeTask('c2', 'Dua Class yang Bekerja Sama', '<p>Class <code>Keranjang</code> menyimpan daftar object <code>Barang</code>. Lengkapi method <code>tambah(barang)</code> dan <code>total()</code>.</p>', `
class Barang:
    def __init__(self, nama, harga):
        self.nama = nama
        self.harga = harga


class Keranjang:
    def __init__(self):
        self.isi = []

    # Tulis method tambah dan total di sini


keranjang = Keranjang()
print(len(keranjang.isi))
`, [['Total dua barang', '(lambda k: (k.tambah(Barang("Buku", 50)), k.tambah(Barang("Pena", 5)), k.total())[2])(Keranjang())', '55'], ['Keranjang kosong', 'Keranjang().total()', '0']],
        ['<code>tambah</code> cukup memakai <code>self.isi.append(barang)</code>.', 'Jumlahkan <code>barang.harga</code> dari setiap isi.'], `
class Barang:
    def __init__(self, nama, harga):
        self.nama = nama
        self.harga = harga


class Keranjang:
    def __init__(self):
        self.isi = []

    def tambah(self, barang):
        self.isi.append(barang)

    def total(self):
        return sum(barang.harga for barang in self.isi)
`),
    ],
  },
  'f3': {
    tasks: [
      task('c1', 'Ratakan Kolom Teks', 'Susun satu baris struk selebar 20 karakter: nama di kiri, harga di kanan dengan dua desimal.',
        'baris_struk(nama, harga)', 'baris_struk("Kopi", 15)',
        [['Panjangnya 20', 'len(baris_struk("Kopi", 15))', '20'], ['Isi baris', 'baris_struk("Kopi", 15)', "'Kopi           15.00'"], ['Nama lebih panjang', 'baris_struk("Roti Bakar", 7.5)', "'Roti Bakar      7.50'"]],
        ['Teks harga: <code>f"{harga:.2f}"</code>.', 'Lebar yang tersisa untuk nama adalah 20 dikurangi panjang teks harga. Pakai <code>ljust()</code>.'], `
teks_harga = f"{harga:.2f}"
return nama.ljust(20 - len(teks_harga)) + teks_harga`),
      task('c2', 'Teks Tegak', 'Kembalikan satu teks yang menampilkan sebuah kata dari atas ke bawah, satu huruf per baris, tanpa baris kosong di akhir.',
        'tegak(kata)', 'tegak("data")',
        [['Empat baris', 'tegak("data")', "'d\\na\\nt\\na'"], ['Satu huruf', 'tegak("x")', "'x'"]],
        ['Gabungkan huruf-hurufnya dengan pemisah baris baru: <code>"\\n".join(...)</code>.'], `
return "\\n".join(kata)`),
    ],
  },
  'f4': {
    demo: demo('property-suhu', `
class Suhu:
    def __init__(self, celsius):
        # Garis bawah berarti: jangan diubah dari luar
        self._celsius = celsius

    @property                # dibaca seperti data, tanpa kurung
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32

surabaya = Suhu(33)
print(surabaya.fahrenheit)
`, 'Pengguna class cukup menulis <code>surabaya.fahrenheit</code>. Cara menghitungnya tersembunyi di dalam, dan itulah abstraksi.'),
    tasks: [
      codeTask('c1', 'Jaga Aturannya', '<p>Buat class <code>Umur</code> yang menyimpan umur. Property <code>nilai</code> dipakai untuk membaca. Saat diisi angka negatif, timbulkan <code>ValueError</code>.</p>', `
class Umur:
    def __init__(self, nilai):
        self._nilai = nilai

    @property
    def nilai(self):
        return self._nilai

    # Tambahkan setter yang menolak angka negatif


def ditolak(umur, angka):
    """True jika pengisian menimbulkan ValueError."""
    try:
        umur.nilai = angka
    except ValueError:
        return True
    except AttributeError:
        return "belum ada setter"
    return False


print(ditolak(Umur(20), -5))
`, [['Angka negatif ditolak', 'ditolak(Umur(20), -5)', 'True'], ['Angka biasa diterima', '(lambda u: (ditolak(u, 21), u.nilai))(Umur(20))', '(False, 21)']],
        ['Setter ditulis dengan <code>@nilai.setter</code>, lalu <code>def nilai(self, baru):</code>.', 'Periksa <code>if baru &lt; 0: raise ValueError(...)</code> sebelum menyimpan.'], `
class Umur:
    def __init__(self, nilai):
        self._nilai = nilai

    @property
    def nilai(self):
        return self._nilai

    @nilai.setter
    def nilai(self, baru):
        if baru < 0:
            raise ValueError("Umur tidak boleh negatif")
        self._nilai = baru


def ditolak(umur, angka):
    """True jika pengisian menimbulkan ValueError."""
    try:
        umur.nilai = angka
    except ValueError:
        return True
    except AttributeError:
        return "belum ada setter"
    return False
`),
    ],
  },
  'f5': {
    demo: demo('pewarisan-kendaraan', `
class Kendaraan:
    def __init__(self, nama):
        self.nama = nama

    def suara(self):
        return "..."

class Motor(Kendaraan):              # Motor adalah Kendaraan
    def suara(self):                 # mengganti method induknya
        return "brum"

class Sepeda(Kendaraan):
    def suara(self):
        return "kring"

for k in [Motor("Vespa"), Sepeda("Polygon")]:
    print(k.nama, "->", k.suara())
`, 'Kedua class tidak menulis <code>__init__</code> sendiri, karena mewarisinya. Perintah <code>k.suara()</code> sama, tetapi hasilnya berbeda. Itulah polimorfisme.'),
    tasks: [
      codeTask('c1', 'Karyawan dan Manajer', '<p>Class <code>Manajer</code> adalah <code>Karyawan</code> dengan tunjangan. Lengkapi supaya <code>gaji()</code> milik Manajer adalah gaji pokok ditambah tunjangan. Pakai <code>super()</code>.</p>', `
class Karyawan:
    def __init__(self, nama, pokok):
        self.nama = nama
        self.pokok = pokok

    def gaji(self):
        return self.pokok


class Manajer(Karyawan):
    def __init__(self, nama, pokok, tunjangan):
        super().__init__(nama, pokok)
        # Simpan tunjangannya, lalu ganti method gaji


print(Manajer("Rina", 10, 3).gaji())
`, [['Pokok ditambah tunjangan', 'Manajer("Rina", 10, 3).gaji()', '13'], ['Karyawan biasa tetap', 'Karyawan("Budi", 7).gaji()', '7'], ['Nama diwarisi', 'Manajer("Rina", 10, 3).nama', "'Rina'"]],
        ['Simpan dengan <code>self.tunjangan = tunjangan</code>.', 'Di method gaji: <code>return super().gaji() + self.tunjangan</code>.'], `
class Karyawan:
    def __init__(self, nama, pokok):
        self.nama = nama
        self.pokok = pokok

    def gaji(self):
        return self.pokok


class Manajer(Karyawan):
    def __init__(self, nama, pokok, tunjangan):
        super().__init__(nama, pokok)
        self.tunjangan = tunjangan

    def gaji(self):
        return super().gaji() + self.tunjangan
`),
    ],
  },
  'f6': {
    tasks: [
      codeTask('c1', 'Balok dan Kubus', '<p>Kubus adalah balok yang semua sisinya sama. Lengkapi class <code>Kubus</code> dengan memakai class <code>Balok</code>, dan tambahkan <code>__str__</code> supaya object kubus tampil sebagai <code>Kubus(sisi=3)</code>.</p>', `
class Balok:
    def __init__(self, panjang, lebar, tinggi):
        self.panjang = panjang
        self.lebar = lebar
        self.tinggi = tinggi

    def volume(self):
        return self.panjang * self.lebar * self.tinggi


class Kubus(Balok):
    def __init__(self, sisi):
        # Panggil __init__ milik Balok di sini
        super().__init__(sisi, 1, 1)


print(Kubus(3).volume())
print(Kubus(3))
`, [['Volume diwarisi', 'Kubus(3).volume()', '27'], ['Tampilan teks', 'str(Kubus(3))', "'Kubus(sisi=3)'"], ['Balok tetap benar', 'Balok(2, 3, 4).volume()', '24']],
        ['Isi ketiga ukuran balok dengan <code>sisi</code>.', '<code>__str__</code> mengembalikan teks, misalnya dengan f-string.'], `
class Balok:
    def __init__(self, panjang, lebar, tinggi):
        self.panjang = panjang
        self.lebar = lebar
        self.tinggi = tinggi

    def volume(self):
        return self.panjang * self.lebar * self.tinggi


class Kubus(Balok):
    def __init__(self, sisi):
        super().__init__(sisi, sisi, sisi)

    def __str__(self):
        return f"Kubus(sisi={self.panjang})"
`),
    ],
  },
  'f7': {
    demo: demo('stack-dan-queue', `
from collections import deque

tumpukan = []                     # stack: riwayat halaman
for halaman in ["beranda", "produk", "keranjang"]:
    tumpukan.append(halaman)
print("Tombol kembali:", tumpukan.pop())

antrean = deque(["Ani", "Budi"])  # queue: antrean kasir
antrean.append("Citra")
print("Dilayani dulu:", antrean.popleft())
`, 'Tombol kembali di browser memakai stack: yang terakhir dibuka keluar dulu. Kasir memakai queue: yang datang pertama dilayani dulu.'),
    tasks: [
      task('c1', 'Kurung yang Seimbang', 'Kembalikan <code>True</code> jika setiap kurung buka punya pasangan yang benar dan urutannya tepat. Jenisnya <code>()</code>, <code>[]</code>, dan <code>{}</code>. Pakai stack.',
        'seimbang(teks)', 'seimbang("([a])")',
        [['Benar', 'seimbang("([a])")', 'True'], ['Tertukar', 'seimbang("([)]")', 'False'], ['Belum ditutup', 'seimbang("((")', 'False'], ['Tutup tanpa buka', 'seimbang(")")', 'False']],
        ['Kurung buka masuk ke stack. Saat bertemu kurung tutup, keluarkan yang teratas dan pastikan cocok.', 'Di akhir, stack harus kosong.'], `
pasangan = {")": "(", "]": "[", "}": "{"}
stack = []
for huruf in teks:
    if huruf in "([{":
        stack.append(huruf)
    elif huruf in pasangan:
        if not stack or stack.pop() != pasangan[huruf]:
            return False
return not stack`),
      task('c2', 'Dua Angka yang Jumlahnya Pas', 'Kembalikan posisi dua angka yang jumlahnya sama dengan <code>target</code>, atau <code>None</code>. Pakai dictionary supaya daftarnya cukup dibaca sekali.',
        'cari_pasangan(angka, target)', 'cari_pasangan([2, 7, 11, 15], 9)',
        [['Dua angka pertama', 'cari_pasangan([2, 7, 11, 15], 9)', '(0, 1)'], ['Angka yang sama', 'cari_pasangan([3, 3], 6)', '(0, 1)'], ['Tidak ada', 'cari_pasangan([1, 2], 9)', 'None']],
        ['Simpan angka yang sudah dilihat beserta posisinya.', 'Untuk setiap angka, tanyakan apakah <code>target - nilai</code> sudah pernah dilihat.'], `
dilihat = {}
for posisi, nilai in enumerate(angka):
    if target - nilai in dilihat:
        return (dilihat[target - nilai], posisi)
    dilihat[nilai] = posisi
return None`),
    ],
  },
  'f8': {
    demo: demo('rekursi-faktorial', `
def faktorial(n, kedalaman=0):
    print("  " * kedalaman + f"faktorial({n})")
    if n <= 1:                      # kasus dasar: berhenti
        return 1
    return n * faktorial(n - 1, kedalaman + 1)

print("Hasil:", faktorial(4))
`, 'Setiap panggilan menunggu panggilan di dalamnya selesai. Tanpa kasus dasar, panggilannya tidak pernah berhenti dan Python menimbulkan RecursionError.'),
    tasks: [
      task('c1', 'Pencarian Biner', 'Kembalikan posisi <code>target</code> di daftar yang sudah urut, atau -1. Setiap langkah harus membuang separuh data.',
        'cari_biner(data, target)', 'cari_biner([1, 3, 5, 7, 9], 7)',
        [['Ditemukan', 'cari_biner([1, 3, 5, 7, 9], 7)', '3'], ['Di ujung', 'cari_biner([1, 3, 5, 7, 9], 1)', '0'], ['Tidak ada', 'cari_biner([1, 3, 5, 7, 9], 4)', '-1'], ['Kosong', 'cari_biner([], 4)', '-1']],
        ['Simpan batas <code>kiri</code> dan <code>kanan</code>, lalu periksa <code>tengah = (kiri + kanan) // 2</code>.', 'Jika nilai tengah terlalu kecil, geser <code>kiri = tengah + 1</code>.'], `
kiri = 0
kanan = len(data) - 1
while kiri <= kanan:
    tengah = (kiri + kanan) // 2
    if data[tengah] == target:
        return tengah
    if data[tengah] < target:
        kiri = tengah + 1
    else:
        kanan = tengah - 1
return -1`),
      task('c2', 'Jumlahkan Daftar Bersarang', 'Daftar bisa berisi angka atau daftar lain, sedalam apa pun. Jumlahkan semua angkanya dengan rekursi.',
        'jumlah_dalam(isi)', 'jumlah_dalam([1, [2, 3], [4, [5]]])',
        [['Tiga tingkat', 'jumlah_dalam([1, [2, 3], [4, [5]]])', '15'], ['Kosong', 'jumlah_dalam([])', '0']],
        ['Jika sebuah unsur berupa daftar (<code>isinstance(unsur, list)</code>), panggil fungsi ini lagi untuk unsur itu.'], `
total = 0
for unsur in isi:
    if isinstance(unsur, list):
        total = total + jumlah_dalam(unsur)
    else:
        total = total + unsur
return total`),
    ],
  },
  'f9': {
    tasks: [
      task('c1', 'Pangkat dengan Rekursi', 'Hitung <code>dasar</code> pangkat <code>n</code> tanpa <code>**</code>. Petunjuknya: 2 pangkat 5 adalah 2 kali 2 pangkat 4.',
        'pangkat(dasar, n)', 'pangkat(2, 5)',
        [['2 pangkat 5', 'pangkat(2, 5)', '32'], ['Pangkat nol', 'pangkat(7, 0)', '1'], ['3 pangkat 3', 'pangkat(3, 3)', '27']],
        ['Kasus dasar: jika <code>n == 0</code>, hasilnya 1.'], `
if n == 0:
    return 1
return dasar * pangkat(dasar, n - 1)`),
      task('c2', 'Semua Susunan Huruf', 'Kembalikan daftar semua susunan huruf dari sebuah kata, diurutkan menurut abjad. Untuk setiap huruf, letakkan di depan, lalu susun sisanya dengan rekursi.',
        'susunan(kata)', 'susunan("abc")',
        [['Tiga huruf', 'susunan("abc")', "['abc', 'acb', 'bac', 'bca', 'cab', 'cba']"], ['Satu huruf', 'susunan("x")', "['x']"]],
        ['Kasus dasar: kata dengan satu huruf.', 'Sisa huruf: <code>kata[:i] + kata[i + 1:]</code>.'], `
if len(kata) <= 1:
    return [kata]
hasil = []
for i in range(len(kata)):
    sisa = kata[:i] + kata[i + 1:]
    for akhir in susunan(sisa):
        hasil.append(kata[i] + akhir)
return sorted(hasil)`),
    ],
  },
  'f10': {
    demo: demo('bfs-jarak', `
from collections import deque

teman = {"Ani": ["Budi", "Citra"], "Budi": ["Dedi"],
         "Citra": ["Dedi"], "Dedi": ["Eka"], "Eka": []}

jarak = {"Ani": 0}
antrean = deque(["Ani"])
while antrean:
    orang = antrean.popleft()
    for t in teman[orang]:
        if t not in jarak:               # baru pertama ditemukan
            jarak[t] = jarak[orang] + 1
            antrean.append(t)
print(jarak)
`, 'BFS menemukan semua orang berjarak 1 lebih dulu, baru yang berjarak 2. Karena itu, jarak pertama yang dicatat pasti yang terpendek.'),
    tasks: [
      task('c1', 'Jalur Terpendek', 'Kembalikan jumlah langkah paling sedikit dari <code>awal</code> ke <code>tujuan</code>, atau -1 jika tidak terhubung.',
        'langkah_terpendek(peta, awal, tujuan)', 'langkah_terpendek(contoh, "A", "D")',
        [['Lewat jalur pendek', 'langkah_terpendek(contoh, "A", "D")', '2'], ['Tempat yang sama', 'langkah_terpendek(contoh, "A", "A")', '0'], ['Tidak terhubung', 'langkah_terpendek(contoh, "D", "A")', '-1']],
        ['Pakai <code>deque</code> dan dictionary jarak seperti di contoh.'], `
jarak = {awal: 0}
antrean = deque([awal])
while antrean:
    sekarang = antrean.popleft()
    if sekarang == tujuan:
        return jarak[sekarang]
    for berikut in peta[sekarang]:
        if berikut not in jarak:
            jarak[berikut] = jarak[sekarang] + 1
            antrean.append(berikut)
return -1`, { top: `from collections import deque

contoh = {"A": ["B", "C"], "B": ["E"], "C": ["D"], "E": ["D"], "D": []}` }),
      task('c2', 'Cara Menaiki Tangga', 'Kamu boleh naik 1 atau 2 anak tangga sekaligus. Hitung banyaknya cara untuk mencapai anak tangga ke-<code>n</code>. Simpan jawaban sebelumnya supaya tidak dihitung ulang.',
        'cara_naik(n)', 'cara_naik(5)',
        [['3 anak tangga', 'cara_naik(3)', '3'], ['5 anak tangga', 'cara_naik(5)', '8'], ['Besar tetapi cepat', 'cara_naik(50)', '20365011074']],
        ['Untuk sampai di anak tangga n, langkah terakhirmu dari n-1 atau n-2.', 'Jadi cara(n) = cara(n-1) + cara(n-2). Cukup simpan dua angka terakhir.'], `
sebelumnya, sekarang = 1, 1
for tangga in range(2, n + 1):
    sebelumnya, sekarang = sekarang, sebelumnya + sekarang
return sekarang`),
    ],
  },
  'f11': {
    tasks: [
      { id: 'a1', type: 'adaptive', title: 'Pemanasan sebelum Ujian', bank: 'python-basics', count: 6 },
    ],
  },
  'f12': {
    tasks: [
      { id: 'a1', type: 'adaptive', title: 'Ulangan Python', bank: 'python-basics', count: 6 },
      { id: 'a2', type: 'adaptive', title: 'Ulangan Pandas', bank: 'pandas', count: 5 },
    ],
  },
};
