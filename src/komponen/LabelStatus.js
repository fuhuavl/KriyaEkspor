// Label berwarna untuk status penugasan, batch, pesanan dan inspeksi (Bagian 10.5).
const WARNA = {
  'Menunggu pembagian': 'abu',
  'Belum mulai': 'abu',
  'Dokumen dalam proses': 'abu',
  'Dalam produksi': 'biru',
  Potong: 'biru',
  Rakit: 'biru',
  Amplas: 'biru',
  Finishing: 'biru',
  'Menunggu verifikasi': 'biru',
  'Selesai produksi': 'kuning',
  'Siap dikirim': 'kuning',
  'Perlu perbaikan': 'merah',
  'Tidak valid': 'merah',
  'Tidak lolos': 'merah',
  'Lolos inspeksi': 'hijau',
  Lolos: 'hijau',
  Valid: 'hijau',
  Dikirim: 'hijau'
}

// Menampilkan teks status sebagai label berwarna sesuai tabel WARNA (abu, biru, kuning, merah, hijau).
export default function LabelStatus({ status }) {
  return <span className={`label label-${WARNA[status] || 'abu'}`}>{status}</span>
}
