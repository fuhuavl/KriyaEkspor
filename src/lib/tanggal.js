// Fungsi bantu tanggal. Tanggal selalu berupa teks "YYYY-MM-DD" (asumsi A21).
// Terhubung dengan:
//  - Dipakai oleh: prisma/ (1 file), app/admin/ (4 file), app/draf/ (1 file), app/eksportir/ (2
//      file), app/perajin/ (3 file), aturan/ (2 file), komponen/ (1 file), layanan/ (7 file), lib/
//      (1 file)

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

// Mengubah angka jadi 2 digit, misalnya 5 menjadi "05".
function duaDigit(angka) {
  return String(angka).padStart(2, '0')
}

// Mengubah "YYYY-MM-DD" menjadi jumlah milidetik UTC tengah malam.
function keMilidetik(tanggal) {
  const [tahun, bulan, hari] = tanggal.split('-').map(Number)
  return Date.UTC(tahun, bulan - 1, hari)
}

// Tanggal hari ini menurut jam laptop (bukan UTC).
export function hariIni() {
  const sekarang = new Date()
  return `${sekarang.getFullYear()}-${duaDigit(sekarang.getMonth() + 1)}-${duaDigit(sekarang.getDate())}`
}

// Menambah (atau mengurangi jika negatif) sejumlah hari pada tanggal.
export function tambahHari(tanggal, jumlahHari) {
  const hasil = new Date(keMilidetik(tanggal) + jumlahHari * 86400000)
  return `${hasil.getUTCFullYear()}-${duaDigit(hasil.getUTCMonth() + 1)}-${duaDigit(hasil.getUTCDate())}`
}

// Selisih hari dari tanggalAwal ke tanggalAkhir (positif jika akhir lebih lambat).
export function selisihHari(tanggalAwal, tanggalAkhir) {
  return Math.round((keMilidetik(tanggalAkhir) - keMilidetik(tanggalAwal)) / 86400000)
}

// "2026-12-15" menjadi "15 Des 2026".
export function formatTanggal(tanggal) {
  if (!tanggal) return '-'
  const [tahun, bulan, hari] = tanggal.split('-').map(Number)
  return `${hari} ${NAMA_BULAN[bulan - 1]} ${tahun}`
}
