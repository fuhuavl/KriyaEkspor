// Fungsi bantu format angka untuk tampilan (Bagian 10.6).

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
