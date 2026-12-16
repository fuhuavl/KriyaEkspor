// Rumus indikator (Bagian 8.6, 8.12, 8.13). Fungsi murni tanpa Prisma, dipakai browser dan server.
// hitungIndikatorMov ditambahkan di Tahap 6.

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
