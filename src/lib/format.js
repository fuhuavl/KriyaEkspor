// Fungsi bantu format untuk tampilan (Bagian 10.6 dan 11.3).
// Terhubung dengan:
//  - Dipakai oleh: app/admin/ (6 file), app/draf/ (1 file), app/eksportir/ (6 file), app/perajin/
//      (5 file), komponen/ (2 file)

// 1250000 menjadi "Rp1.250.000".
export function formatRupiah(angka) {
  if (angka === null || angka === undefined || Number.isNaN(Number(angka))) return '-'
  const bulat = Math.round(Number(angka))
  const teks = String(Math.abs(bulat)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${bulat < 0 ? '-' : ''}Rp${teks}`
}

// 14.3 menjadi "14,3%". null menjadi "Belum ada data".
export function formatPersen(angka) {
  if (angka === null || angka === undefined || Number.isNaN(Number(angka))) return 'Belum ada data'
  return `${Number(angka).toFixed(1).replace('.', ',')}%`
}

// Id angka di database menjadi kode tampilan, misalnya kodeTampil('PSN', 3) = "PSN-003".
export function kodeTampil(awalan, id) {
  if (id === null || id === undefined) return '-'
  return `${awalan}-${String(id).padStart(3, '0')}`
}

// Harga pesanan: 0 berarti pesanan custom yang harganya belum diisi perajin.
export function formatHarga(angka) {
  if (Number(angka) === 0) return 'Menunggu harga dari perajin'
  return formatRupiah(angka)
}
