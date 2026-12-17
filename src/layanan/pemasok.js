// Layanan pemasok: daftar, tambah, ubah status dokumen (FR-29). Hanya di server.
// Pemasok tidak dapat dihapus agar riwayat permintaan bahan tetap utuh.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/pemasok/[id]/route.js, app/api/pemasok/route.js
//  - Memakai: lib/prisma.js, aturan/validasi.js, aturan/nilai.js
import { prisma } from '@/lib/prisma.js'
import { rapikan, validasiPemasok } from '@/aturan/validasi.js'
import { STATUS_DOKUMEN_PEMASOK } from '@/aturan/nilai.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }

// Membungkus errors validasi menjadi jawaban gagal (status 400) dengan pesan error pertama.
function gagalValidasi(errors) {
  return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
}

// Daftar semua pemasok urut nama beserta jumlah permintaan bahan yang diteruskan kepadanya.
export async function daftarPemasok() {
  const semua = await prisma.pemasok.findMany({
    orderBy: { nama: 'asc' },
    include: { _count: { select: { permintaan_bahan: true } } }
  })
  const data = semua.map(({ _count, ...pemasok }) => ({ ...pemasok, jumlah_permintaan: _count.permintaan_bahan }))
  return { ok: true, data }
}

// Menambah pemasok baru setelah validasi (termasuk cek nama kembar).
export async function tambahPemasok(data) {
  const isian = {
    nama: rapikan(data?.nama) ?? '',
    lokasi: rapikan(data?.lokasi) ?? '',
    status_dokumen: rapikan(data?.status_dokumen) ?? ''
  }
  const semua = await prisma.pemasok.findMany({ select: { nama: true } })
  const errors = validasiPemasok(isian, semua.map((pemasok) => pemasok.nama))
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)
  const baru = await prisma.pemasok.create({ data: isian })
  return { ok: true, data: { id: baru.id } }
}

// Mengubah status dokumen pemasok (Lengkap atau Dalam proses).
export async function ubahStatusPemasok(id, data) {
  if (!Number.isInteger(id) || id < 1) return TIDAK_DITEMUKAN
  const pemasok = await prisma.pemasok.findUnique({ where: { id } })
  if (!pemasok) return TIDAK_DITEMUKAN
  const status = rapikan(data?.status_dokumen)
  if (!STATUS_DOKUMEN_PEMASOK.includes(status)) return gagalValidasi({ status_dokumen: 'Pilih status dokumen' })
  await prisma.pemasok.update({ where: { id }, data: { status_dokumen: status } })
  return { ok: true, data: { id } }
}
