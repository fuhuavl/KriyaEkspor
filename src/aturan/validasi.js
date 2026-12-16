// Fungsi validasi per form (Bagian 14). Setiap fungsi mengembalikan objek errors,
// kosong jika semua isian valid. Dipakai di browser dan di server (API).
import {
  BUTIR_INSPEKSI,
  JENIS_BAHAN,
  JENIS_PRODUK,
  LOKASI_BENGKEL,
  SATUAN_VOLUME,
  STATUS_DOKUMEN_PEMASOK
} from './nilai.js'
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

// Foto yang dikirim ke server: data URL gambar maksimal 500 KB (Bagian 14.3).
export function fotoValid(foto) {
  return typeof foto === 'string' && foto.startsWith('data:image/') && foto.length <= 500 * 1024
}

// Form Catat Batch Bahan (FR-15). Foto dokumen opsional.
export function validasiBatch(data, hariIni) {
  const errors = {}
  if (!JENIS_BAHAN.includes(rapikan(data.jenis_bahan))) errors.jenis_bahan = 'Pilih jenis bahan'
  const volume = rapikan(data.volume)
  const angkaVolume = Number(volume)
  if (volume === '' || volume === null || volume === undefined || !Number.isFinite(angkaVolume) || angkaVolume <= 0) {
    errors.volume = 'Volume harus lebih dari 0'
  } else if (angkaVolume > 10000) {
    errors.volume = 'Volume maksimal 10.000'
  }
  if (!SATUAN_VOLUME.includes(rapikan(data.satuan))) errors.satuan = 'Pilih satuan'
  if (!bilanganBulat(data.pemasok_id, 1, Number.MAX_SAFE_INTEGER)) errors.pemasok_id = 'Pilih pemasok'
  const tanggal = String(rapikan(data.tanggal_terima) ?? '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) errors.tanggal_terima = 'Isi tanggal terima'
  else if (tanggal > hariIni) errors.tanggal_terima = 'Tanggal terima tidak boleh setelah hari ini'
  if (panjang(data.no_dokumen) > 50) errors.no_dokumen = 'Nomor dokumen maksimal 50 karakter'
  if (data.foto_dokumen && !fotoValid(data.foto_dokumen)) errors.foto_dokumen = 'Foto terlalu besar atau tidak valid'
  return errors
}

// Form Lengkapi Dokumen (FR-16): foto wajib, nomor dokumen opsional.
export function validasiDokumen(data) {
  const errors = {}
  if (panjang(data.no_dokumen) > 50) errors.no_dokumen = 'Nomor dokumen maksimal 50 karakter'
  if (!data.foto_dokumen) errors.foto_dokumen = 'Foto dokumen wajib diunggah'
  else if (!fotoValid(data.foto_dokumen)) errors.foto_dokumen = 'Foto terlalu besar atau tidak valid'
  return errors
}

// Form Verifikasi Batch (FR-26): catatan wajib jika Tidak valid.
export function validasiVerifikasi(data) {
  const errors = {}
  const keputusan = rapikan(data.keputusan)
  if (!['Valid', 'Tidak valid'].includes(keputusan)) errors.keputusan = 'Pilih keputusan verifikasi'
  if (panjang(data.catatan) > 300) errors.catatan = 'Catatan maksimal 300 karakter'
  else if (keputusan === 'Tidak valid' && panjang(data.catatan) === 0) errors.catatan = 'Tulis alasan batch tidak valid'
  return errors
}

// Kotak Harga Pokok (FR-14).
export function validasiHargaPokok(data) {
  const errors = {}
  if (!bilanganBulat(data.harga_pokok_per_unit, 1, 100000000)) {
    errors.harga_pokok_per_unit = 'Harga pokok harus angka lebih dari 0'
  }
  return errors
}

// Catatan pada Update Status Produksi (FR-13). Aturan status ada di cekStatusProduksi.
export function validasiStatusProduksi(data) {
  const errors = {}
  if (panjang(data.catatan) > 300) errors.catatan = 'Catatan maksimal 300 karakter'
  return errors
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
// Catatan dan foto wajib jika ada butir Tidak sesuai (Bagian 8.9 langkah 3).
export function validasiInspeksi(data) {
  const errors = {}
  const nilaiButir = BUTIR_INSPEKSI.map((butir) => data[butir.nama])
  if (nilaiButir.some((nilai) => typeof nilai !== 'boolean')) {
    errors.checklist = 'Semua butir checklist wajib dipilih'
  }
  const adaTidakSesuai = nilaiButir.includes(false)
  if (panjang(data.catatan) > 300) errors.catatan = 'Catatan maksimal 300 karakter'
  else if (adaTidakSesuai && panjang(data.catatan) === 0) errors.catatan = 'Catatan wajib diisi jika ada butir tidak sesuai'
  if (data.foto && !fotoValid(data.foto)) errors.foto = 'Foto terlalu besar atau tidak valid'
  else if (adaTidakSesuai && !data.foto) errors.foto = 'Foto wajib diunggah jika ada butir tidak sesuai'
  return errors
}

// Form Tambah Desain (FR-17): foto wajib.
export function validasiDesain(data) {
  const errors = {}
  if (panjang(data.nama) < 3) errors.nama = 'Nama desain minimal 3 karakter'
  else if (panjang(data.nama) > 100) errors.nama = 'Nama desain maksimal 100 karakter'
  if (!JENIS_PRODUK.includes(rapikan(data.jenis_produk))) errors.jenis_produk = 'Pilih jenis produk'
  if (panjang(data.deskripsi) < 10) errors.deskripsi = 'Deskripsi minimal 10 karakter'
  else if (panjang(data.deskripsi) > 300) errors.deskripsi = 'Deskripsi maksimal 300 karakter'
  if (!data.foto) errors.foto = 'Foto desain wajib diunggah'
  else if (!fotoValid(data.foto)) errors.foto = 'Foto terlalu besar atau tidak valid'
  return errors
}

// Tanggal kirim: wajib, tidak sebelum tanggal pesan, tidak setelah hari ini (Bagian 8.11 langkah 5).
export function errorTanggalKirim(tanggalKirim, tanggalPesan, hariIni) {
  const tanggal = String(rapikan(tanggalKirim) ?? '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return 'Isi tanggal kirim'
  if (tanggal < tanggalPesan) return 'Tanggal kirim tidak boleh sebelum tanggal pesan'
  if (tanggal > hariIni) return 'Tanggal kirim tidak boleh setelah hari ini'
  return null
}

// Form Catat Pengiriman (FR-28). Status pesanan diperiksa di cekPengiriman.
export function validasiPengiriman(data, tanggalPesan, hariIni) {
  const errors = {}
  const galatTanggal = errorTanggalKirim(data.tanggal_kirim, tanggalPesan, hariIni)
  if (galatTanggal) errors.tanggal_kirim = galatTanggal
  if (panjang(data.keterangan_kirim) > 200) errors.keterangan_kirim = 'Keterangan maksimal 200 karakter'
  return errors
}
