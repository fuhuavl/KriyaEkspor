// Mengisi database dengan data awal (Bagian 11.6). Dijalankan oleh Prisma:
// npx prisma migrate dev, npm run db:reset, atau npx prisma db seed.
// Terhubung dengan:
//  - Memakai: src/lib/prisma.js, src/lib/dataAwal.js (isi data awal), src/lib/sesi.js (hash
//      password)
//  - Mengisi tabel dari: prisma/schema.prisma
//  - Dijalankan oleh: npm run db:reset dan npx prisma db seed (package.json)
import { prisma } from '../src/lib/prisma.js'
import { isiDataAwal } from '../src/lib/dataAwal.js'
import { hariIni } from '../src/lib/tanggal.js'

try {
  await isiDataAwal(prisma, hariIni())
  console.log('Data awal KriyaEkspor berhasil diisi.')
} catch (galat) {
  console.error(galat)
  process.exitCode = 1
} finally {
  await prisma.$disconnect()
}
