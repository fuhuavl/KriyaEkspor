// Layanan permintaan bahan: admin melihat permintaan dari perajin dan meneruskannya ke pemasok
// yang sesuai. Pemasok bukan pengguna aplikasi; admin hanya mencatat ke pemasok mana diteruskan. Hanya di server.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/permintaan-bahan/[id]/route.js,
//      app/api/permintaan-bahan/route.js
//  - Memakai: lib/prisma.js, aturan/validasi.js
import { prisma } from '@/lib/prisma.js'
import { bilanganBulat, rapikan } from '@/aturan/validasi.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }

// Semua permintaan bahan, yang menunggu admin lebih dulu.
export async function daftarPermintaan() {
  const semua = await prisma.permintaanBahan.findMany({
    orderBy: { id: 'desc' },
    include: {
      pemasok: { select: { id: true, nama: true } },
      penugasan: {
        select: {
          id: true,
          pesanan_id: true,
          bengkel: { select: { nama: true, lokasi: true } },
          pesanan: { select: { nama_produk: true } }
        }
      }
    }
  })
  const data = semua.sort((a, b) => Number(b.status === 'Menunggu admin') - Number(a.status === 'Menunggu admin'))
  return { ok: true, data }
}

// Teruskan ke pemasok: hanya permintaan Menunggu admin, pemasok wajib dipilih, catatan maksimal 300 karakter.
export async function teruskanPermintaan(id, data) {
  if (!Number.isInteger(id) || id < 1) return TIDAK_DITEMUKAN
  const permintaan = await prisma.permintaanBahan.findUnique({ where: { id } })
  if (!permintaan) return TIDAK_DITEMUKAN
  if (permintaan.status !== 'Menunggu admin') {
    return { ok: false, status: 409, pesan: 'Permintaan ini sudah diteruskan', errors: {} }
  }
  const errors = {}
  const pemasokId = rapikan(data?.pemasok_id)
  const pemasok = bilanganBulat(pemasokId, 1, Number.MAX_SAFE_INTEGER)
    ? await prisma.pemasok.findUnique({ where: { id: Number(pemasokId) } })
    : null
  if (!pemasok) errors.pemasok_id = 'Pilih pemasok'
  const catatan = rapikan(data?.catatan) ?? ''
  if (String(catatan).length > 300) errors.catatan = 'Catatan maksimal 300 karakter'
  if (Object.keys(errors).length > 0) return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
  await prisma.permintaanBahan.update({
    where: { id },
    data: { status: 'Diteruskan ke pemasok', pemasok_id: pemasok.id, catatan_admin: catatan }
  })
  return { ok: true, data: { id } }
}
