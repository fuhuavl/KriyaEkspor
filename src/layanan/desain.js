// Layanan desain (FR-17, FR-23). Hanya di server.
// Perajin melihat desain miliknya; eksportir melihat semua desain. Keduanya lengkap dengan foto.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/desain/route.js
//  - Memakai: lib/prisma.js, lib/tanggal.js, aturan/validasi.js
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { rapikan, validasiDesain } from '@/aturan/validasi.js'

// Perajin: desain miliknya. Eksportir: semua desain. Keduanya lengkap dengan foto.
export async function daftarDesain(pengguna) {
  if (pengguna.role === 'perajin') {
    const data = await prisma.desain.findMany({
      where: { bengkel_id: pengguna.bengkel_id ?? -1 },
      include: { bengkel: { select: { id: true, nama: true, buka_order: true } } },
      orderBy: { id: 'desc' }
    })
    return { ok: true, data }
  }
  const data = await prisma.desain.findMany({
    select: {
      id: true,
      nama: true,
      jenis_produk: true,
      deskripsi: true,
      foto: true,
      harga_per_unit: true,
      bengkel: { select: { id: true, nama: true, lokasi: true, buka_order: true } }
    },
    orderBy: { id: 'asc' }
  })
  return { ok: true, data }
}

// Tambah desain milik bengkel perajin yang sedang masuk (Bagian 8.10 langkah 1).
export async function tambahDesain(pengguna, data) {
  if (!pengguna.bengkel_id) return { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }
  const isian = {
    nama: rapikan(data?.nama) ?? '',
    jenis_produk: rapikan(data?.jenis_produk) ?? '',
    deskripsi: rapikan(data?.deskripsi) ?? '',
    harga_per_unit: rapikan(data?.harga_per_unit) ?? '',
    foto: data?.foto || null
  }
  const errors = validasiDesain(isian)
  if (Object.keys(errors).length > 0) {
    return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
  }
  const baru = await prisma.desain.create({
    data: { ...isian, harga_per_unit: Number(isian.harga_per_unit), bengkel_id: pengguna.bengkel_id, dibuat: hariIni() }
  })
  return { ok: true, data: { id: baru.id } }
}
