// Daftar nilai pilihan tetap (Bagian 8.1). Ditulis persis seperti di dokumen.
// Dipakai di browser dan server.

export const ROLE = ['admin', 'perajin', 'eksportir']

export const LOKASI_BENGKEL = ['Jepara', 'Yogyakarta', 'Bali']

export const JENIS_PRODUK = ['Furnitur kayu', 'Kerajinan kayu', 'Rotan']

export const JENIS_BAHAN = ['Jati', 'Mahoni', 'Mindi', 'Sonokeling', 'Rotan', 'Lainnya']

export const SATUAN_VOLUME = ['m³', 'kg']

export const STATUS_DOKUMEN_PEMASOK = ['Lengkap', 'Dalam proses']

export const STATUS_PENUGASAN = [
  'Belum mulai',
  'Potong',
  'Rakit',
  'Amplas',
  'Finishing',
  'Selesai produksi',
  'Perlu perbaikan',
  'Lolos inspeksi'
]

export const STATUS_BATCH = ['Dokumen dalam proses', 'Menunggu verifikasi', 'Valid', 'Tidak valid']

export const HASIL_INSPEKSI = ['Lolos', 'Tidak lolos']

export const STATUS_PESANAN = ['Menunggu pembagian', 'Dalam produksi', 'Siap dikirim', 'Dikirim']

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

// Status yang boleh dipilih perajin (Bagian 8.7 aturan 5). Perlu perbaikan dan
// Lolos inspeksi hanya diberikan oleh hasil inspeksi.
export const STATUS_PRODUKSI = STATUS_PENUGASAN.slice(0, 6)

