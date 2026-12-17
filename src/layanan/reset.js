// Layanan Reset Data Demo (FR-07). Hanya di server.
// Semua baris dihapus lalu data awal diisi ulang dalam satu transaksi.
// Karena semua pengguna dibuat ulang dengan token_sesi kosong, semua sesi ikut terhapus.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/reset/route.js
//  - Memakai: lib/prisma.js, lib/dataAwal.js, lib/tanggal.js
import { prisma } from '@/lib/prisma.js'
import { isiDataAwal } from '@/lib/dataAwal.js'
import { hariIni } from '@/lib/tanggal.js'

// Mengembalikan seluruh database ke data demo awal (semua sesi login ikut terhapus).
export async function resetDataDemo() {
  await isiDataAwal(prisma, hariIni())
  return { ok: true, data: null }
}
