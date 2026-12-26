// Peraga setiap subtopik. try: { chip, rows, expr, out, say }. Baris: [key, value, tanda, nilai lama].
// py: kode yang dijalankan pemeriksa untuk memastikan setiap jawaban sama dengan Python asli.
const A = ['"pena"', '3']; const B = ['"buku"', '2'];
const S = 'stok = {"pena": 3, "buku": 2}\n';
const at = (r, mark, old) => [r[0], r[1], mark, old];
export const VISUALS = {
  buat: { name: 'stok', slots: 3, toggle: [A, B, ['"spidol"', '6']], ask: 'Masukkan barang ke dictionary', start: [], say: 'Setiap barang memiliki satu key dan satu value.' },
  ambil: { name: 'stok', slots: 2, ask: 'Cari jumlah barang', start: [A, B], tries: [
    { chip: 'pena', rows: [at(A, 'on'), B], expr: 'stok["pena"]', out: '3', say: 'Python menemukan "pena", lalu memberikan value-nya.', py: S },
    { chip: 'buku', rows: [A, at(B, 'on')], expr: 'stok["buku"]', out: '2', say: 'Key yang digunakan berbeda, jadi value-nya juga berbeda.', py: S }] },
  keyerror: { name: 'stok', slots: 3, ask: 'Coba tiga ejaan ini', start: [A, B], tries: [
    { chip: '"pena"', rows: [at(A, 'on'), B], expr: 'stok["pena"]', out: '3', say: 'Ejaannya sama persis, jadi ditemukan.', py: S },
    { chip: '"Pena"', rows: [A, B, ['"Pena"', 'tidak ada', 'none']], expr: 'stok["Pena"]', out: "KeyError: 'Pena'", say: 'Huruf besar dan kecil dianggap berbeda.', py: S },
    { chip: '"buku "', rows: [A, B, ['"buku "', 'tidak ada', 'none']], expr: 'stok["buku "]', out: "KeyError: 'buku '", say: 'Ada satu spasi setelah buku, jadi key-nya tidak sama.', py: S }] },
  ubah: { name: 'stok', slots: 2, ask: 'Ubah jumlah pena', start: [A, B], tries: [
    { chip: 'Tambah 5', rows: [['"pena"', '8', 'on', '3'], B], expr: 'stok["pena"] = stok["pena"] + 5', out: '8', say: 'Jumlah lama diambil, ditambah 5, lalu disimpan lagi.', py: S, show: 'stok["pena"]' },
    { chip: 'Ganti jadi 5', rows: [['"pena"', '5', 'on', '3'], B], expr: 'stok["pena"] = 5', out: '5', say: 'Jumlah lama tidak digunakan. Value-nya langsung diganti.', py: S, show: 'stok["pena"]' }] },
  tambah: { name: 'stok', slots: 3, ask: 'Simpan dengan key yang baru atau yang sudah ada', start: [A, B], tries: [
    { chip: 'penghapus = 4', rows: [A, B, ['"penghapus"', '4', 'on']], expr: 'stok["penghapus"] = 4', out: '4', say: 'Key-nya belum ada, jadi Python membuat pasangan baru.', py: S, show: 'stok["penghapus"]' },
    { chip: 'pena = 7', rows: [['"pena"', '7', 'on', '3'], B], expr: 'stok["pena"] = 7', out: '7', say: 'Key-nya sudah ada, jadi hanya value-nya yang berganti.', py: S, show: 'stok["pena"]' }] },
  in: { name: 'stok', slots: 3, ask: 'Tanyakan apakah sebuah key ada', start: [A, B], tries: [
    { chip: 'pena', rows: [at(A, 'on'), B], expr: '"pena" in stok', out: 'True', say: 'Key "pena" ada.', py: S },
    { chip: 'spidol', rows: [A, B, ['"spidol"', 'tidak ada', 'none']], expr: '"spidol" in stok', out: 'False', say: 'Tidak ada, dan programmu tidak berhenti karena error.', py: S },
    { chip: '3', rows: [A, B, ['3', 'tidak ada', 'none']], expr: '3 in stok', out: 'False', say: '3 adalah value. in hanya memeriksa key.', py: S }] },
  get: { name: 'stok', slots: 3, ask: 'Ambil dengan angka pengganti', start: [A, B], tries: [
    { chip: 'pena', rows: [at(A, 'on'), B], expr: 'stok.get("pena", 0)', out: '3', say: 'Key-nya ada, jadi angka 0 tidak digunakan.', py: S },
    { chip: 'spidol', rows: [A, B, ['"spidol"', 'gunakan 0', 'none']], expr: 'stok.get("spidol", 0)', out: '0', say: 'Key-nya tidak ada, jadi 0 yang digunakan. Isi stok tidak berubah.', py: S }] },
  items: { name: 'stok', slots: 2, ask: 'Jalankan putaran for loop', start: [A, B], tries: [
    { chip: 'Putaran 1', rows: [at(A, 'on'), B], expr: 'print(nama, jumlah)', out: 'pena 3', say: 'nama berisi "pena", dan jumlah berisi 3.', py: `${S}nama, jumlah = list(stok.items())[0]\n` },
    { chip: 'Putaran 2', rows: [A, at(B, 'on')], expr: 'print(nama, jumlah)', out: 'buku 2', say: 'Kedua variable menerima isi pasangan berikutnya.', py: `${S}nama, jumlah = list(stok.items())[1]\n` }] },
  hitung: { name: 'hitung', slots: 2, ask: 'Baca penjualan satu per satu', start: [], tries: [
    { chip: '1. pena', rows: [['"pena"', '1', 'on', '0']], expr: 'hitung.get("pena", 0) + 1', out: '1', say: 'Pena belum pernah muncul, jadi mulai dari 0.', py: 'hitung = {}\n' },
    { chip: '2. buku', rows: [['"pena"', '1'], ['"buku"', '1', 'on', '0']], expr: 'hitung.get("buku", 0) + 1', out: '1', say: 'Buku juga baru pertama muncul.', py: 'hitung = {"pena": 1}\n' },
    { chip: '3. pena', rows: [['"pena"', '2', 'on', '1'], ['"buku"', '1']], expr: 'hitung.get("pena", 0) + 1', out: '2', say: 'Pena sudah memiliki hitungan 1, jadi sekarang menjadi 2.', py: 'hitung = {"pena": 1, "buku": 1}\n' }] },
  ringkas: { name: 'stok', slots: 2, ask: 'Pilih yang ingin diketahui', start: [A, B], tries: [
    { chip: 'Berapa jenis?', rows: [at(A, 'key'), at(B, 'key')], expr: 'len(stok)', out: '2', say: 'len() menghitung pasangannya, bukan jumlah barangnya.', py: S },
    { chip: 'Berapa barang?', rows: [at(A, 'value'), at(B, 'value')], expr: 'sum(stok.values())', out: '5', say: 'values() mengambil 3 dan 2, lalu sum() menjumlahkannya.', py: S }] },
  method: { name: 'stok', slots: 2, ask: 'Bandingkan cara menulisnya', start: [A, B], tries: [
    { chip: 'len(stok)', rows: [at(A, 'key'), at(B, 'key')], expr: 'len(stok)', out: '2', say: 'len() adalah function. Datanya ditulis di dalam kurung.', py: S },
    { chip: 'stok.get("pena")', rows: [at(A, 'on'), B], expr: 'stok.get("pena")', out: '3', say: 'get() adalah method. Ditulis setelah titik.', py: S },
    { chip: 'stok.len()', rows: [A, B], expr: 'stok.len()', out: "AttributeError: 'dict' object has no attribute 'len'", say: 'Dictionary tidak memiliki method bernama len.', py: S }] },
  hapus: { name: 'stok', slots: 2, ask: 'Hapus buku dengan dua cara', start: [A, B], tries: [
    { chip: 'pop()', rows: [A, at(B, 'gone')], expr: 'stok.pop("buku")', out: '2', say: 'Buku dihapus, dan jumlah terakhirnya diberikan kepadamu.', py: S },
    { chip: 'del', rows: [A, at(B, 'gone')], expr: 'del stok["buku"]', out: "{'pena': 3}", say: 'Buku dihapus, tetapi jumlah terakhirnya tidak diberikan. Yang tampil adalah isi stok.', py: S, show: 'stok' }] },
  urut: { name: 'stok', slots: 3, ask: 'Pilih cara mengurutkan', start: [['"pena"', '1'], ['"buku"', '4'], ['"spidol"', '2']], tries: [
    { chip: 'Menurut nama', rows: [['"buku"', '4', 'key'], ['"pena"', '1', 'key'], ['"spidol"', '2', 'key']], expr: 'sorted(stok)', out: "['buku', 'pena', 'spidol']", say: 'Tanpa pengaturan, yang diurutkan adalah key-nya.', py: 'stok = {"pena": 1, "buku": 4, "spidol": 2}\n' },
    { chip: 'Dari yang terbanyak', rows: [['"buku"', '4', 'value'], ['"spidol"', '2', 'value'], ['"pena"', '1', 'value']], expr: 'sorted(stok, key=stok.get, reverse=True)', out: "['buku', 'spidol', 'pena']", say: 'Urutannya mengikuti jumlah, dari yang terbesar.', py: 'stok = {"pena": 1, "buku": 4, "spidol": 2}\n' }] },
  kapan: { name: 'saldo', slots: 2, ask: 'Simpan saldo dua orang bernama Budi', start: [], tries: [
    { chip: 'Key: nama', rows: [['"Budi"', '250', 'on', '100']], expr: '{"Budi": 100, "Budi": 250}', out: "{'Budi': 250}", say: 'Saldo Budi yang pertama tertimpa tanpa peringatan.', py: '' },
    { chip: 'Key: nomor akun', rows: [['"A01"', '100', 'on'], ['"A02"', '250', 'on']], expr: '{"A01": 100, "A02": 250}', out: "{'A01': 100, 'A02': 250}", say: 'Nomor akun tidak pernah kembar, jadi keduanya tersimpan.', py: '' }] },
};
