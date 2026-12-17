// Label berwarna untuk status pesanan, pesanan masuk, permintaan bahan dan inspeksi (Bagian 10.5).
// Terhubung dengan:
//  - Dipakai oleh: app/admin/ (4 file), app/eksportir/ (4 file), app/perajin/ (4 file), komponen/
//      (1 file)
const WARNA = {
  'Menunggu konfirmasi': 'kuning',
  'Menunggu acc harga': 'kuning',
  'Menunggu bahan': 'kuning',
  'Menunggu admin': 'kuning',
  'Dalam proses': 'biru',
  'Dalam produksi': 'biru',
  'Diteruskan ke pemasok': 'biru',
  'Selesai produksi': 'biru',
  'Perlu perbaikan': 'merah',
  'Tidak lolos': 'merah',
  Ditolak: 'merah',
  'Ditolak perajin': 'merah',
  Dibatalkan: 'merah',
  'Lolos inspeksi': 'hijau',
  'Kirim': 'hijau',
  Lolos: 'hijau',
  Diterima: 'hijau',
  Dikirim: 'hijau',
  Selesai: 'hijau',
  'Open order': 'hijau',
  'Close order': 'abu'
}

// Menampilkan teks status sebagai label berwarna sesuai tabel WARNA (abu, biru, kuning, merah, hijau).
export default function LabelStatus({ status }) {
  return <span className={`label label-${WARNA[status] || 'abu'}`}>{status}</span>
}
