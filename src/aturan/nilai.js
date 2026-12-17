// Daftar nilai pilihan tetap (Bagian 8.1). Ditulis persis seperti di dokumen.
// Dipakai di browser dan server.
// Terhubung dengan:
//  - Dipakai oleh: app/admin/ (3 file), app/eksportir/ (2 file), app/login/ (1 file), app/ (1
//      file), app/perajin/ (3 file), aturan/ (2 file), komponen/ (2 file), layanan/ (3 file)

export const ROLE = ['admin', 'perajin', 'eksportir']

export const LOKASI_BENGKEL = ['Jepara', 'Yogyakarta', 'Bali']

export const JENIS_PRODUK = ['Furnitur kayu', 'Kerajinan kayu', 'Rotan']

export const JENIS_BAHAN = ['Jati', 'Mahoni', 'Mindi', 'Sonokeling', 'Rotan', 'Lainnya']

export const SATUAN_VOLUME = ['m³', 'kg']

export const STATUS_DOKUMEN_PEMASOK = ['Lengkap', 'Dalam proses']

// Status pesanan di sisi perajin (satu pesanan = satu bengkel).
export const STATUS_PENUGASAN = [
  'Menunggu konfirmasi',
  'Menunggu acc harga',
  'Menunggu bahan',
  'Dalam proses',
  'Selesai produksi',
  'Perlu perbaikan',
  'Lolos inspeksi',
  'Ditolak',
  'Dibatalkan'
]

// Status permintaan bahan dari perajin ke admin.
export const STATUS_PERMINTAAN = ['Menunggu admin', 'Diteruskan ke pemasok', 'Diterima']

export const HASIL_INSPEKSI = ['Lolos', 'Tidak lolos']

export const STATUS_PESANAN = ['Menunggu konfirmasi', 'Menunggu acc harga', 'Menunggu bahan', 'Dalam produksi', 'Kirim', 'Dikirim', 'Selesai', 'Ditolak perajin', 'Dibatalkan']

// Lima butir checklist inspeksi (Bagian 8.9 langkah 2), sesuai kolom tabel Inspeksi.
export const BUTIR_INSPEKSI = [
  { nama: 'cek_ukuran', label: 'Ukuran sesuai spesifikasi' },
  { nama: 'cek_kadar_air', label: 'Kadar air bahan sesuai standar' },
  { nama: 'cek_konstruksi', label: 'Sambungan dan konstruksi kuat' },
  { nama: 'cek_finishing', label: 'Finishing rata dan warna sesuai' },
  { nama: 'cek_permukaan', label: 'Tidak ada cacat permukaan' }
]

// Beranda setiap role (Bagian 8.2 langkah 3).
export const BERANDA_ROLE = { admin: '/admin', perajin: '/perajin', eksportir: '/eksportir' }

// Nama role untuk tampilan.
export const NAMA_ROLE = { admin: 'Admin Konsorsium', perajin: 'Perajin', eksportir: 'Eksportir' }

// Mengembalikan alamat beranda sesuai role; role tak dikenal diarahkan ke /login.
export function berandaRole(role) {
  return BERANDA_ROLE[role] || '/login'
}



// Status pesanan yang sudah tidak berjalan lagi; ditampilkan di bagian Riwayat.
export const STATUS_RIWAYAT = ['Selesai', 'Ditolak perajin', 'Dibatalkan']
