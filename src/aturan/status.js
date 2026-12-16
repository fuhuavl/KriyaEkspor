// Aturan status (Bagian 8). Fungsi murni tanpa Prisma, dipakai browser dan server.
import { BUTIR_INSPEKSI, STATUS_PRODUKSI } from './nilai.js'
import { bilanganBulat, errorTanggalKirim, validasiInspeksi } from './validasi.js'

// Status pesanan dihitung, tidak disimpan (Bagian 8.4 aturan 4, asumsi A11).
// daftarPenugasan: penugasan milik pesanan ini.
export function statusPesanan(pesanan, daftarPenugasan = []) {
  const milikPesanan = daftarPenugasan.filter(
    (penugasan) => penugasan.pesanan_id === undefined || penugasan.pesanan_id === pesanan.id
  )
  if (pesanan.tanggal_kirim) return 'Dikirim'
  if (milikPesanan.length === 0) return 'Menunggu pembagian'
  if (milikPesanan.every((penugasan) => penugasan.status === 'Lolos inspeksi')) return 'Siap dikirim'
  return 'Dalam produksi'
}

// Pembagian pesanan ke bengkel (Bagian 8.5).
// pesanan: { jumlah, status }, kandidat: [{ id, sisa_kapasitas }],
// daftarJumlah: { [bengkelId]: jumlah }. Mengembalikan errors (kosong jika boleh disimpan).
export function cekPembagian(pesanan, kandidat, daftarJumlah = {}) {
  const errors = {}
  if (pesanan.status !== 'Menunggu pembagian') {
    errors.pesanan = 'Pesanan ini sudah dibagi'
    return errors
  }
  const totalSisa = kandidat.reduce((jumlah, bengkel) => jumlah + Math.max(bengkel.sisa_kapasitas, 0), 0)
  if (totalSisa < pesanan.jumlah) {
    errors.kapasitas = 'Kapasitas bengkel tidak cukup untuk pesanan ini'
  }
  let total = 0
  for (const bengkel of kandidat) {
    const isian = daftarJumlah[bengkel.id] ?? 0
    const sisa = Math.max(bengkel.sisa_kapasitas, 0)
    if (!bilanganBulat(isian, 0, Number.MAX_SAFE_INTEGER)) {
      errors[`bengkel_${bengkel.id}`] = 'Jumlah harus angka bulat 0 atau lebih'
      continue
    }
    if (Number(isian) > sisa) {
      errors[`bengkel_${bengkel.id}`] = `Melebihi sisa kapasitas bengkel (${sisa} unit)`
    }
    total += Number(isian)
  }
  const idKandidat = kandidat.map((bengkel) => String(bengkel.id))
  const adaLuarKandidat = Object.keys(daftarJumlah).some(
    (id) => !idKandidat.includes(String(id)) && Number(daftarJumlah[id]) > 0
  )
  if (adaLuarKandidat) errors.kapasitas = 'Bengkel tidak cocok dengan jenis produk pesanan'
  if (total !== pesanan.jumlah) {
    errors.total = `Total pembagian harus sama dengan jumlah pesanan (${pesanan.jumlah} unit)`
  }
  return errors
}

// Perubahan status produksi oleh perajin (Bagian 8.7 aturan 6).
// Mengembalikan null jika boleh, atau { kode, pesan } (kode 409 = data sudah berubah, 400 = isian salah).
export function cekStatusProduksi(penugasan, statusBaru) {
  if (penugasan.status === 'Lolos inspeksi') {
    return { kode: 409, pesan: 'Penugasan sudah lolos inspeksi dan tidak bisa diubah' }
  }
  if (!STATUS_PRODUKSI.includes(statusBaru)) {
    return { kode: 400, pesan: 'Pilih status produksi' }
  }
  if (statusBaru === 'Selesai produksi' && !penugasan.batch_id) {
    return { kode: 400, pesan: 'Pilih batch bahan sebelum menandai selesai produksi' }
  }
  return null
}

// Status awal batch: ada foto dokumen = Menunggu verifikasi (Bagian 8.8 aturan 3).
export function statusAwalBatch(adaFoto) {
  return adaFoto ? 'Menunggu verifikasi' : 'Dokumen dalam proses'
}

// Hasil inspeksi: Lolos jika kelima butir Sesuai (true), selain itu Tidak lolos (asumsi A12).
export function hasilChecklist(cek) {
  return BUTIR_INSPEKSI.every((butir) => cek[butir.nama] === true) ? 'Lolos' : 'Tidak lolos'
}

// Inspeksi hanya untuk penugasan Selesai produksi (Bagian 8.9 langkah 1 dan 8).
// Mengembalikan null jika boleh, atau { kode, pesan, errors }.
export function cekInspeksi(penugasan, data) {
  if (penugasan.status !== 'Selesai produksi') {
    return { kode: 409, pesan: 'Penugasan ini tidak sedang menunggu inspeksi', errors: {} }
  }
  const errors = validasiInspeksi(data)
  if (Object.keys(errors).length > 0) return { kode: 400, pesan: Object.values(errors)[0], errors }
  return null
}

// Catat pengiriman hanya jika pesanan Siap dikirim dan tanggalnya benar (Bagian 8.11).
// Mengembalikan errors (kosong jika boleh disimpan).
export function cekPengiriman(status, tanggalKirim, tanggalPesan, hariIni) {
  if (status !== 'Siap dikirim') return { pesanan: 'Belum semua bengkel lolos inspeksi' }
  const galatTanggal = errorTanggalKirim(tanggalKirim, tanggalPesan, hariIni)
  return galatTanggal ? { tanggal_kirim: galatTanggal } : {}
}
