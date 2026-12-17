// Prisma Client dibuat sekali (singleton) agar tidak membuat koneksi berulang
// saat server pengembangan memuat ulang kode (Bagian 13.2 aturan 8). Hanya di server.
// Terhubung dengan:
//  - Dipakai oleh: prisma/ (1 file), layanan/ (10 file), lib/ (1 file)
import { PrismaClient } from '@prisma/client'

const tempatGlobal = globalThis

export const prisma = tempatGlobal.prismaKriyaEkspor ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  tempatGlobal.prismaKriyaEkspor = prisma
}
