// Layanan Reset Data Demo (FR-07). Hanya di server.
// Semua baris dihapus lalu data awal diisi ulang dalam satu transaksi.
// Karena semua pengguna dibuat ulang dengan token_sesi kosong, semua sesi ikut terhapus.
import { prisma } from '@/lib/prisma.js'
import { isiDataAwal } from '@/lib/dataAwal.js'
import { hariIni } from '@/lib/tanggal.js'

// Mengembalikan seluruh database ke data demo awal (semua sesi login ikut terhapus).
export async function resetDataDemo() {
  await isiDataAwal(prisma, hariIni())
  return { ok: true, data: null }
}
