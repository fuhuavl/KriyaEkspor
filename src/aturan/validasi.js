// Fungsi validasi per form (Bagian 14). Setiap fungsi mengembalikan objek errors,
// kosong jika semua isian valid. Dipakai di browser dan di server (API).
// Tahap 2: login, profil, kapasitas, pesanan. Fungsi form lain ditambahkan di tahap berikutnya.
import { JENIS_PRODUK, LOKASI_BENGKEL } from './nilai.js'
import { tambahHari } from '../lib/tanggal.js'

// Membuang spasi di awal dan akhir teks (Bagian 14.1 aturan 1).
export function rapikan(nilai) {
  return typeof nilai === 'string' ? nilai.trim() : nilai
}

// Bilangan bulat dalam rentang; kosong, bukan angka atau desimal ditolak (Bagian 14.1 aturan 2).
export function bilanganBulat(nilai, terkecil, terbesar) {
  const teks = rapikan(nilai)
  if (teks === '' || teks === null || teks === undefined) return false
  const angka = Number(teks)
  return Number.isInteger(angka) && angka >= terkecil && angka <= terbesar
}

// Panjang teks setelah dirapikan.
function panjang(nilai) {
  return String(rapikan(nilai) ?? '').length
}

// Form Login: username dan password wajib diisi.
export function validasiLogin(data) {
  const errors = {}
  if (!rapikan(data.username)) errors.username = 'Username wajib diisi'
  if (!rapikan(data.password)) errors.password = 'Password wajib diisi'
  return errors
}

// Form Profil Bengkel (FR-08). info.adaPenugasanAktif dan info.jenisProdukLama
// dipakai untuk aturan jenis produk terkunci (Bagian 8.6 aturan 5).
export function validasiProfil(data, info = {}) {
  const errors = {}
  if (panjang(data.nama) < 3) errors.nama = 'Nama bengkel minimal 3 karakter'
  else if (panjang(data.nama) > 100) errors.nama = 'Nama bengkel maksimal 100 karakter'
  if (panjang(data.pemilik) < 3) errors.pemilik = 'Nama pemilik minimal 3 karakter'
  else if (panjang(data.pemilik) > 100) errors.pemilik = 'Nama pemilik maksimal 100 karakter'
  if (!LOKASI_BENGKEL.includes(rapikan(data.lokasi))) errors.lokasi = 'Pilih lokasi'
  const jenis = rapikan(data.jenis_produk)
  if (!JENIS_PRODUK.includes(jenis)) {
    errors.jenis_produk = 'Pilih jenis produk'
  } else if (info.adaPenugasanAktif && info.jenisProdukLama && jenis !== info.jenisProdukLama) {
    errors.jenis_produk = 'Jenis produk tidak bisa diubah selama ada penugasan aktif'
  }
  if (!/^[0-9]{10,13}$/.test(String(rapikan(data.no_hp) ?? ''))) {
    errors.no_hp = 'Nomor HP harus 10–13 digit angka'
  }
  if (panjang(data.deskripsi) > 300) errors.deskripsi = 'Deskripsi maksimal 300 karakter'
  return errors
}

// Form Kapasitas (FR-09). unitTerpakai = jumlah unit penugasan aktif bengkel.
export function validasiKapasitas(data, unitTerpakai = 0) {
  const errors = {}
  if (!bilanganBulat(data.kapasitas_per_bulan, 1, 1000)) {
    errors.kapasitas_per_bulan = 'Kapasitas harus 1–1000 unit'
  } else if (Number(rapikan(data.kapasitas_per_bulan)) < unitTerpakai) {
    errors.kapasitas_per_bulan = `Kapasitas tidak boleh lebih kecil dari unit yang sedang dikerjakan (${unitTerpakai} unit)`
  }
  if (!bilanganBulat(data.jumlah_pekerja, 1, 200)) {
    errors.jumlah_pekerja = 'Jumlah pekerja harus 1–200 orang'
  }
  return errors
}

// Form Buat dan Ubah Pesanan (FR-19, FR-20). hariIni berformat YYYY-MM-DD.
export function validasiPesanan(data, hariIni) {
  const errors = {}
  if (panjang(data.nama_produk) < 3) errors.nama_produk = 'Nama produk minimal 3 karakter'
  else if (panjang(data.nama_produk) > 100) errors.nama_produk = 'Nama produk maksimal 100 karakter'
  if (!JENIS_PRODUK.includes(rapikan(data.jenis_produk))) errors.jenis_produk = 'Pilih jenis produk'
  if (panjang(data.spesifikasi) < 10) {
    errors.spesifikasi = 'Spesifikasi minimal 10 karakter agar jelas bagi bengkel'
  } else if (panjang(data.spesifikasi) > 1000) {
    errors.spesifikasi = 'Spesifikasi maksimal 1000 karakter'
  }
  if (!bilanganBulat(data.jumlah, 1, 10000)) errors.jumlah = 'Jumlah harus 1–10.000 unit'
  if (!bilanganBulat(data.harga_per_unit, 1000, 100000000)) {
    errors.harga_per_unit = 'Harga per unit harus Rp1.000–Rp100.000.000'
  }
  const tenggat = String(rapikan(data.tenggat) ?? '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tenggat) || tenggat < tambahHari(hariIni, 1)) {
    errors.tenggat = 'Tenggat paling cepat besok'
  }
  return errors
}
