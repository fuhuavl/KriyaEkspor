// Aturan status (Bagian 8). Fungsi murni tanpa Prisma, dipakai browser dan server.
// Alur: eksportir memesan langsung ke satu bengkel; perajin menerima, menolak atau meminta bahan;
// perajin menandai selesai dengan foto hasil; admin menginspeksi; perajin menandai sudah dikirim.
// Terhubung dengan:
//  - Memakai: aturan/nilai.js, aturan/validasi.js
//  - Dipakai oleh: app/admin/ (1 file), app/draf/ (1 file), app/perajin/ (1 file), layanan/ (3
//      file), tests/ (1 file)
import { BUTIR_INSPEKSI, JENIS_BAHAN, SATUAN_VOLUME } from './nilai.js'
import { bilanganBulat, fotoValid, rapikan, validasiInspeksi } from './validasi.js'

// Status pesanan dihitung dari penugasannya (satu pesanan = satu penugasan), tidak disimpan.
export function statusPesanan(pesanan, daftarPenugasan = []) {
  if (pesanan.tanggal_diterima) return 'Selesai'
  if (pesanan.tanggal_kirim) return 'Dikirim'
  const penugasan = daftarPenugasan.find((isi) => isi.pesanan_id === undefined || isi.pesanan_id === pesanan.id)
  if (!penugasan) return 'Menunggu konfirmasi'
  if (penugasan.status === 'Ditolak') return 'Ditolak perajin'
  if (['Menunggu konfirmasi', 'Menunggu acc harga', 'Menunggu bahan', 'Dibatalkan'].includes(penugasan.status)) return penugasan.status
  if (penugasan.status === 'Lolos inspeksi') return 'Kirim'
  return 'Dalam produksi'
}

// Eksportir boleh mengubah pesanan selama perajin belum menerimanya.
export function bisaDiubahEksportir(pesanan, daftarPenugasan = []) {
  return statusPesanan(pesanan, daftarPenugasan) === 'Menunggu konfirmasi'
}

// Aksi perajin pada satu pesanan masuk, dan status penugasan sesudahnya.
export const AKSI_PERAJIN = {
  // Pesanan custom (harga diisi perajin) lebih dulu ke Menunggu acc harga, lihat aksiPenugasan.
  terima: { nama: 'Terima pesanan', dari: ['Menunggu konfirmasi'], ke: 'Dalam proses' },
  minta_bahan: { nama: 'Minta bahan', dari: ['Menunggu konfirmasi', 'Dalam proses'], ke: 'Menunggu bahan' },
  tolak: { nama: 'Tolak pesanan', dari: ['Menunggu konfirmasi'], ke: 'Ditolak' },
  bahan_diterima: { nama: 'Bahan diterima', dari: ['Menunggu bahan'], ke: 'Dalam proses' },
  selesai: { nama: 'Tandai selesai produksi', dari: ['Dalam proses', 'Perlu perbaikan'], ke: 'Selesai produksi' },
  kirim: { nama: 'Tandai sudah dikirim', dari: ['Lolos inspeksi'], ke: 'Lolos inspeksi' }
}

// Panjang teks setelah dirapikan.
function panjang(nilai) {
  return String(rapikan(nilai) ?? '').length
}

// Daftar bahan yang diminta: 1–10 baris, tiap baris jenis, jumlah, satuan wajib, detail maksimal 300 karakter.
// Error ditulis dengan kunci bahan_<urutan>_<kolom>, misalnya bahan_0_jumlah.
export function cekDaftarBahan(daftar) {
  const errors = {}
  if (!Array.isArray(daftar) || daftar.length === 0) return { bahan: 'Isi minimal satu jenis bahan' }
  if (daftar.length > 10) return { bahan: 'Maksimal 10 jenis bahan dalam satu permintaan' }
  daftar.forEach((isi, urutan) => {
    const awal = `bahan_${urutan}_`
    if (!JENIS_BAHAN.includes(rapikan(isi?.jenis_bahan))) errors[`${awal}jenis_bahan`] = 'Pilih jenis bahan'
    const jumlah = Number(rapikan(isi?.jumlah))
    if (!rapikan(isi?.jumlah) || !Number.isFinite(jumlah) || jumlah <= 0 || jumlah > 10000) errors[`${awal}jumlah`] = 'Jumlah bahan harus lebih dari 0'
    if (!SATUAN_VOLUME.includes(rapikan(isi?.satuan))) errors[`${awal}satuan`] = 'Pilih satuan'
    if (panjang(isi?.detail) > 300) errors[`${awal}detail`] = 'Detail maksimal 300 karakter'
  })
  return errors
}

// Memeriksa satu aksi perajin. info: { perluHarga, permintaanTerbuka (belum Diterima), sudahDikirim }.
// Mengembalikan null jika boleh, atau { kode, pesan, errors } (409 = status sudah berubah, 400 = isian salah).
export function cekAksi(penugasan, aksi, data = {}, info = {}) {
  const aturan = AKSI_PERAJIN[aksi]
  if (!aturan) return { kode: 400, pesan: 'Aksi tidak dikenal', errors: {} }
  if (!aturan.dari.includes(penugasan.status)) {
    return { kode: 409, pesan: `Aksi ${aturan.nama.toLowerCase()} tidak bisa dilakukan saat status ${penugasan.status}`, errors: {} }
  }
  const errors = {}
  const butuhHarga = info.perluHarga && penugasan.status === 'Menunggu konfirmasi' && ['terima', 'minta_bahan'].includes(aksi)
  if (butuhHarga && !bilanganBulat(data.harga_per_unit, 1000, 100000000)) {
    errors.harga_per_unit = 'Isi harga per unit Rp1.000–Rp100.000.000'
  }
  if (aksi === 'tolak') {
    if (panjang(data.alasan) < 5) errors.alasan = 'Tulis alasan penolakan minimal 5 karakter'
    else if (panjang(data.alasan) > 300) errors.alasan = 'Alasan maksimal 300 karakter'
  }
  if (aksi === 'minta_bahan') Object.assign(errors, cekDaftarBahan(data.bahan))
  if (aksi === 'bahan_diterima') {
    const terbuka = info.permintaanTerbuka || []
    if (terbuka.length === 0 || terbuka.some((isi) => isi.status !== 'Diteruskan ke pemasok')) {
      return { kode: 409, pesan: 'Admin belum meneruskan semua permintaan bahan ke pemasok', errors: {} }
    }
  }
  if (aksi === 'selesai') {
    if (!data.foto_hasil) errors.foto_hasil = 'Foto hasil wajib diunggah'
    else if (!fotoValid(data.foto_hasil)) errors.foto_hasil = 'Foto terlalu besar atau tidak valid'
    if (panjang(data.catatan) > 300) errors.catatan = 'Catatan maksimal 300 karakter'
  }
  if (aksi === 'kirim') {
    if (info.sudahDikirim) return { kode: 409, pesan: 'Pesanan sudah ditandai dikirim', errors: {} }
    if (panjang(data.keterangan_kirim) > 200) errors.keterangan_kirim = 'Keterangan maksimal 200 karakter'
  }
  if (Object.keys(errors).length > 0) return { kode: 400, pesan: Object.values(errors)[0], errors }
  return null
}

// Hasil inspeksi: Lolos jika kelima butir Sesuai (true), selain itu Tidak lolos (asumsi A12).
export function hasilChecklist(cek) {
  return BUTIR_INSPEKSI.every((butir) => cek[butir.nama] === true) ? 'Lolos' : 'Tidak lolos'
}

// Inspeksi hanya untuk penugasan Selesai produksi (Bagian 8.9 langkah 1 dan 8).
// Mengembalikan null jika boleh, atau { kode, pesan, errors }.
export function cekInspeksi(penugasan, data) {
  if (penugasan.status !== 'Selesai produksi') {
    return { kode: 409, pesan: 'Pesanan ini tidak sedang menunggu inspeksi', errors: {} }
  }
  const errors = validasiInspeksi(data)
  if (Object.keys(errors).length > 0) return { kode: 400, pesan: Object.values(errors)[0], errors }
  return null
}

// Eksportir menyetujui atau menolak harga dari perajin: hanya saat penugasan Menunggu acc harga.
export function cekPutusanHarga(penugasan) {
  if (!penugasan || penugasan.status !== 'Menunggu acc harga') {
    return { kode: 409, pesan: 'Pesanan ini tidak sedang menunggu persetujuan harga', errors: {} }
  }
  return null
}

// Status penugasan setelah eksportir menyetujui harga: Menunggu bahan jika masih ada permintaan bahan terbuka.
export function statusSetelahAccHarga(permintaanTerbuka = []) {
  return permintaanTerbuka.length > 0 ? 'Menunggu bahan' : 'Dalam proses'
}

// Eksportir menandai barang sudah diterima: hanya untuk pesanan berstatus Dikirim.
export function cekBarangDiterima(pesanan, daftarPenugasan = []) {
  if (statusPesanan(pesanan, daftarPenugasan) !== 'Dikirim') {
    return { kode: 409, pesan: 'Barang hanya bisa ditandai diterima setelah pesanan dikirim', errors: {} }
  }
  return null
}
