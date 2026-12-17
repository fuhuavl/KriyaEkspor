// Rumus indikator MOV (Bagian 8.15). Fungsi murni tanpa Prisma, dipakai browser dan server.
// Terhubung dengan:
//  - Memakai: lib/tanggal.js
//  - Dipakai oleh: app/perajin/ (2 file), layanan/ (2 file), tests/ (1 file)
import { selisihHari } from '../lib/tanggal.js'

// Dibulatkan satu angka desimal.
function satuDesimal(angka) {
  return Math.round(angka * 10) / 10
}

// Persentase dibulatkan satu angka desimal; pembagi 0 menghasilkan null ("Belum ada data").
function persen(pembilang, pembagi) {
  if (pembagi === 0) return null
  return satuDesimal((pembilang / pembagi) * 100)
}

// Pesanan yang masih berjalan di bengkel: selain Lolos inspeksi, Ditolak dan Dibatalkan.
export function penugasanAktif(penugasan) {
  return !['Lolos inspeksi', 'Ditolak', 'Dibatalkan'].includes(penugasan.status)
}

// Persentase lolos inspeksi pertama satu bengkel, untuk Direktori Bengkel. data: { penugasan, inspeksi }.
export function lolosPertamaBengkel(data, bengkelId) {
  const idPenugasan = data.penugasan.filter((penugasan) => penugasan.bengkel_id === bengkelId).map((penugasan) => penugasan.id)
  const pertama = data.inspeksi.filter((inspeksi) => inspeksi.inspeksi_ke === 1 && idPenugasan.includes(inspeksi.penugasan_id))
  return persen(pertama.filter((inspeksi) => inspeksi.hasil === 'Lolos').length, pertama.length)
}

// Baseline dan target MOV. arah 'naik': tercapai jika nilai >= target; 'turun': jika nilai <= target.
export const INDIKATOR_MOV = [
  { kode: 'pembeli_baru', nama: 'Perajin mendapat pembeli baru', satuan: '%', baseline: 15, target: 30, arah: 'naik' },
  { kode: 'waktu_pemenuhan', nama: 'Waktu pemenuhan pesanan', satuan: 'hari', baseline: 45, target: 35, arah: 'turun' },
  { kode: 'lolos_inspeksi_pertama', nama: 'Lolos inspeksi pertama', satuan: '%', baseline: 68, target: 85, arah: 'naik' },
  { kode: 'perajin_aktif', nama: 'Perajin aktif', satuan: '%', baseline: 30, target: 60, arah: 'naik' }
]

// Empat indikator MOV dari data aplikasi. data berisi larik bengkel, pesanan, penugasan dan inspeksi.
export function hitungIndikatorMov(data, hariIni) {
  const inspeksiPertama = data.inspeksi.filter((inspeksi) => inspeksi.inspeksi_ke === 1)
  const lolosPertama = inspeksiPertama.filter((inspeksi) => inspeksi.hasil === 'Lolos').length
  const dikirim = data.pesanan.filter((pesanan) => pesanan.tanggal_kirim)
  const totalHari = dikirim.reduce((jumlah, pesanan) => jumlah + selisihHari(pesanan.tanggal_pesan, pesanan.tanggal_kirim), 0)
  const bengkelDipesan = data.bengkel.filter((bengkel) =>
    data.penugasan.some((penugasan) => penugasan.bengkel_id === bengkel.id && !['Ditolak', 'Dibatalkan'].includes(penugasan.status))
  ).length
  const bengkelAktif = data.bengkel.filter((bengkel) => selisihHari(bengkel.terakhir_aktif, hariIni) <= 90).length
  const nilai = {
    pembeli_baru: persen(bengkelDipesan, data.bengkel.length),
    waktu_pemenuhan: dikirim.length === 0 ? null : satuDesimal(totalHari / dikirim.length),
    lolos_inspeksi_pertama: persen(lolosPertama, inspeksiPertama.length),
    perajin_aktif: persen(bengkelAktif, data.bengkel.length)
  }
  return INDIKATOR_MOV.map((indikator) => {
    const angka = nilai[indikator.kode]
    const tercapai = angka !== null && (indikator.arah === 'naik' ? angka >= indikator.target : angka <= indikator.target)
    return { ...indikator, nilai: angka, tercapai }
  })
}
