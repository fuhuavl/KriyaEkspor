// Aturan status (Bagian 8). Fungsi murni tanpa Prisma, dipakai browser dan server.
// Tahap 2: statusPesanan. cekPembagian, cekStatusProduksi, statusAwalBatch,
// hasilChecklist, cekInspeksi dan cekPengiriman ditambahkan di tahap berikutnya.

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
