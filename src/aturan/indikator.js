// Rumus indikator (Bagian 8.6, 8.12, 8.13, 8.15). Fungsi murni tanpa Prisma, dipakai browser dan server.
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

// Penugasan aktif = penugasan berstatus selain Lolos inspeksi (Bagian 8.5 aturan 7).
export function penugasanAktif(penugasan) {
  return penugasan.status !== 'Lolos inspeksi'
}

// Unit terpakai = jumlah unit semua penugasan aktif bengkel (Bagian 8.6 aturan 3).
export function hitungUnitTerpakai(bengkel, daftarPenugasan) {
  return daftarPenugasan
    .filter((penugasan) => penugasan.bengkel_id === bengkel.id && penugasanAktif(penugasan))
    .reduce((jumlah, penugasan) => jumlah + penugasan.jumlah, 0)
}

// Sisa kapasitas = kapasitas per bulan − unit terpakai.
export function hitungSisaKapasitas(bengkel, daftarPenugasan) {
  return bengkel.kapasitas_per_bulan - hitungUnitTerpakai(bengkel, daftarPenugasan)
}

// Rentang kapasitas tersedia untuk direktori bengkel (Bagian 8.12).
export function rentangKapasitas(sisa) {
  if (sisa <= 0) return 'Penuh'
  if (sisa <= 20) return '1–20 unit'
  if (sisa <= 50) return '21–50 unit'
  return 'Lebih dari 50 unit'
}

// Statistik mutu dan bukti asal satu bengkel (Bagian 8.12).
// data berisi larik penugasan, inspeksi dan batch.
export function statistikBengkel(data, bengkelId) {
  const idPenugasan = data.penugasan
    .filter((penugasan) => penugasan.bengkel_id === bengkelId)
    .map((penugasan) => penugasan.id)
  const inspeksiPertama = data.inspeksi.filter(
    (inspeksi) => inspeksi.inspeksi_ke === 1 && idPenugasan.includes(inspeksi.penugasan_id)
  )
  const lolosPertama = inspeksiPertama.filter((inspeksi) => inspeksi.hasil === 'Lolos').length
  const batchBengkel = data.batch.filter((batch) => batch.bengkel_id === bengkelId)
  const batchValid = batchBengkel.filter((batch) => batch.status === 'Valid').length
  return {
    lolosInspeksiPertama: persen(lolosPertama, inspeksiPertama.length),
    batchValid: persen(batchValid, batchBengkel.length)
  }
}

// Ringkasan margin bengkel (Bagian 8.13, asumsi A8). daftarPesanan dipakai untuk harga per unit.
// Penugasan tanpa harga pokok mendapat margin null ("Harga pokok belum diisi").
export function ringkasanMargin(daftarPenugasan, daftarPesanan) {
  const nilaiMentah = []
  const baris = daftarPenugasan.map((penugasan) => {
    const pesanan = daftarPesanan.find((isi) => isi.id === penugasan.pesanan_id)
    const pendapatan = penugasan.jumlah * (pesanan ? pesanan.harga_per_unit : 0)
    if (penugasan.harga_pokok_per_unit === null || penugasan.harga_pokok_per_unit === undefined || pendapatan === 0) {
      return { penugasan_id: penugasan.id, pendapatan, biaya_pokok: null, margin: null }
    }
    const biayaPokok = penugasan.jumlah * penugasan.harga_pokok_per_unit
    const margin = ((pendapatan - biayaPokok) / pendapatan) * 100
    nilaiMentah.push(margin)
    return { penugasan_id: penugasan.id, pendapatan, biaya_pokok: biayaPokok, margin: satuDesimal(margin) }
  })
  const rataRata = nilaiMentah.length === 0
    ? null
    : satuDesimal(nilaiMentah.reduce((jumlah, nilai) => jumlah + nilai, 0) / nilaiMentah.length)
  return { baris, rataRata }
}

// Baseline dan target MOV (Bagian 8.15). arah 'naik': tercapai jika nilai >= target;
// arah 'turun': tercapai jika nilai <= target.
export const INDIKATOR_MOV = [
  { kode: 'lolos_inspeksi_pertama', nama: 'Lolos inspeksi pertama', satuan: '%', baseline: 68, target: 85, arah: 'naik' },
  { kode: 'waktu_pemenuhan', nama: 'Waktu pemenuhan', satuan: 'hari', baseline: 45, target: 35, arah: 'turun' },
  { kode: 'pembeli_baru', nama: 'Perajin mendapat pembeli baru', satuan: '%', baseline: 15, target: 30, arah: 'naik' },
  { kode: 'bukti_asal_valid', nama: 'Batch dengan bukti asal valid', satuan: '%', baseline: 65, target: 90, arah: 'naik' },
  { kode: 'perajin_aktif', nama: 'Perajin aktif', satuan: '%', baseline: 30, target: 60, arah: 'naik' },
  { kode: 'margin', nama: 'Margin bersih perajin', satuan: '%', baseline: 12, target: 15, arah: 'naik' }
]

// Enam indikator MOV dari data aplikasi (Bagian 8.15). data berisi larik bengkel, pesanan,
// penugasan, batch dan inspeksi. Nilai null berarti pembagi 0 ("Belum ada data").
export function hitungIndikatorMov(data, hariIni) {
  const inspeksiPertama = data.inspeksi.filter((inspeksi) => inspeksi.inspeksi_ke === 1)
  const lolosPertama = inspeksiPertama.filter((inspeksi) => inspeksi.hasil === 'Lolos').length
  const dikirim = data.pesanan.filter((pesanan) => pesanan.tanggal_kirim)
  const totalHari = dikirim.reduce((jumlah, pesanan) => jumlah + selisihHari(pesanan.tanggal_pesan, pesanan.tanggal_kirim), 0)
  const bengkelBerpenugasan = data.bengkel.filter((bengkel) =>
    data.penugasan.some((penugasan) => penugasan.bengkel_id === bengkel.id)
  ).length
  const batchValid = data.batch.filter((batch) => batch.status === 'Valid').length
  const bengkelAktif = data.bengkel.filter((bengkel) => selisihHari(bengkel.terakhir_aktif, hariIni) <= 90).length

  const nilai = {
    lolos_inspeksi_pertama: persen(lolosPertama, inspeksiPertama.length),
    waktu_pemenuhan: dikirim.length === 0 ? null : satuDesimal(totalHari / dikirim.length),
    pembeli_baru: persen(bengkelBerpenugasan, data.bengkel.length),
    bukti_asal_valid: persen(batchValid, data.batch.length),
    perajin_aktif: persen(bengkelAktif, data.bengkel.length),
    margin: ringkasanMargin(data.penugasan, data.pesanan).rataRata
  }
  return INDIKATOR_MOV.map((indikator) => {
    const angka = nilai[indikator.kode]
    const tercapai = angka !== null && (indikator.arah === 'naik' ? angka >= indikator.target : angka <= indikator.target)
    return { ...indikator, nilai: angka, tercapai }
  })
}
