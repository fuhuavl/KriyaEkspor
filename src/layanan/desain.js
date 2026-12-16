// Layanan desain (FR-17, FR-23). Hanya di server.
// Foto desain hanya dikirim ke bengkel pemilik; katalog eksportir tanpa foto (Bagian 13.2 aturan 6).
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { rapikan, validasiDesain } from '@/aturan/validasi.js'

// Perajin: desain miliknya lengkap dengan foto. Eksportir: semua desain tanpa foto.
export async function daftarDesain(pengguna) {
  if (pengguna.role === 'perajin') {
    const data = await prisma.desain.findMany({
      where: { bengkel_id: pengguna.bengkel_id ?? -1 },
      include: { bengkel: { select: { id: true, nama: true } } },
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
      bengkel: { select: { id: true, nama: true } }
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
    foto: data?.foto || null
  }
  const errors = validasiDesain(isian)
  if (Object.keys(errors).length > 0) {
    return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
  }
  const baru = await prisma.desain.create({
    data: { ...isian, bengkel_id: pengguna.bengkel_id, dibuat: hariIni() }
  })
  return { ok: true, data: { id: baru.id } }
}
