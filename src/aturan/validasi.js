// Fungsi validasi per form (Bagian 14). Setiap fungsi mengembalikan objek errors,
// kosong jika semua isian valid. Dipakai di browser dan di server (API).
// Terhubung dengan:
//  - Memakai: aturan/nilai.js, lib/tanggal.js
//  - Dipakai oleh: app/admin/ (2 file), app/login/ (1 file), app/perajin/ (2 file), aturan/ (1
//      file), komponen/ (1 file), layanan/ (8 file), tests/ (1 file)
import { BUTIR_INSPEKSI, JENIS_PRODUK, LOKASI_BENGKEL, STATUS_DOKUMEN_PEMASOK } from './nilai.js'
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

// Form Buat dan Ubah Pesanan (FR-19, FR-20). Harga per unit tidak diisi eksportir. hariIni berformat YYYY-MM-DD.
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
  const tenggat = String(rapikan(data.tenggat) ?? '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tenggat) || tenggat < tambahHari(hariIni, 1)) {
    errors.tenggat = 'Tenggat paling cepat besok'
  }
  if (data.foto_referensi && !fotoValid(data.foto_referensi)) errors.foto_referensi = 'Foto terlalu besar atau tidak valid'
  return errors
}

// Foto yang dikirim ke server: data URL gambar maksimal 500 KB (Bagian 14.3).
export function fotoValid(foto) {
  return typeof foto === 'string' && foto.startsWith('data:image/') && foto.length <= 500 * 1024
}

// Form Tambah Pemasok (FR-29). daftarNamaLain: nama pemasok yang sudah ada.
export function validasiPemasok(data, daftarNamaLain = []) {
  const errors = {}
  const nama = String(rapikan(data.nama) ?? '')
  if (nama.length < 3) errors.nama = 'Nama pemasok minimal 3 karakter'
  else if (nama.length > 100) errors.nama = 'Nama pemasok maksimal 100 karakter'
  else if (daftarNamaLain.some((lain) => lain.trim().toLowerCase() === nama.toLowerCase())) {
    errors.nama = 'Nama pemasok sudah terdaftar'
  }
  if (panjang(data.lokasi) < 3) errors.lokasi = 'Lokasi minimal 3 karakter'
  else if (panjang(data.lokasi) > 100) errors.lokasi = 'Lokasi maksimal 100 karakter'
  if (!STATUS_DOKUMEN_PEMASOK.includes(rapikan(data.status_dokumen))) errors.status_dokumen = 'Pilih status dokumen'
  return errors
}

// Form Inspeksi Mutu (FR-27). Setiap butir wajib true (Sesuai) atau false (Tidak sesuai).
// Catatan wajib jika ada butir Tidak sesuai. Foto hasil dikirim perajin, bukan admin.
export function validasiInspeksi(data) {
  const errors = {}
  const nilaiButir = BUTIR_INSPEKSI.map((butir) => data[butir.nama])
  if (nilaiButir.some((nilai) => typeof nilai !== 'boolean')) {
    errors.checklist = 'Semua butir checklist wajib dipilih'
  }
  const adaTidakSesuai = nilaiButir.includes(false)
  if (panjang(data.catatan) > 300) errors.catatan = 'Catatan maksimal 300 karakter'
  else if (adaTidakSesuai && panjang(data.catatan) === 0) errors.catatan = 'Catatan wajib diisi jika ada butir tidak sesuai'
  return errors
}

// Form Tambah Desain (FR-17): foto dan harga per unit wajib.
export function validasiDesain(data) {
  const errors = {}
  if (panjang(data.nama) < 3) errors.nama = 'Nama desain minimal 3 karakter'
  else if (panjang(data.nama) > 100) errors.nama = 'Nama desain maksimal 100 karakter'
  if (!JENIS_PRODUK.includes(rapikan(data.jenis_produk))) errors.jenis_produk = 'Pilih jenis produk'
  if (panjang(data.deskripsi) < 10) errors.deskripsi = 'Deskripsi minimal 10 karakter'
  else if (panjang(data.deskripsi) > 300) errors.deskripsi = 'Deskripsi maksimal 300 karakter'
  if (!bilanganBulat(data.harga_per_unit, 1000, 100000000)) errors.harga_per_unit = 'Harga per unit harus Rp1.000–Rp100.000.000'
  if (!data.foto) errors.foto = 'Foto desain wajib diunggah'
  else if (!fotoValid(data.foto)) errors.foto = 'Foto terlalu besar atau tidak valid'
  return errors
}

