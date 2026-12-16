// Layanan batch bahan: daftar, catat, lengkapi dokumen (FR-15, FR-16) dan verifikasi (FR-26).
// Hanya di server.
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { rapikan, validasiBatch, validasiDokumen, validasiVerifikasi } from '@/aturan/validasi.js'
import { statusAwalBatch } from '@/aturan/status.js'
import { STATUS_BATCH } from '@/aturan/nilai.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }

// Membungkus errors validasi menjadi jawaban gagal (status 400) dengan pesan error pertama.
function gagalValidasi(errors) {
  return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
}

const SERTAKAN = {
  pemasok: { select: { id: true, nama: true, status_dokumen: true } },
  bengkel: { select: { id: true, nama: true, lokasi: true } }
}

// Perajin melihat batch bengkelnya; admin melihat semua batch (filter ?status=).
export async function daftarBatch(pengguna, status) {
  const where = pengguna.role === 'perajin' ? { bengkel_id: pengguna.bengkel_id ?? -1 } : {}
  if (STATUS_BATCH.includes(status)) where.status = status
  const data = await prisma.batch.findMany({ where, include: SERTAKAN, orderBy: { id: 'desc' } })
  return { ok: true, data }
}

// Catat batch baru dan perbarui tanggal terakhir aktif bengkel (FR-15).
export async function catatBatch(pengguna, data) {
  if (!pengguna.bengkel_id) return TIDAK_DITEMUKAN
  const isian = {
    jenis_bahan: rapikan(data?.jenis_bahan) ?? '',
    volume: rapikan(data?.volume) ?? '',
    satuan: rapikan(data?.satuan) ?? '',
    pemasok_id: rapikan(data?.pemasok_id) ?? '',
    tanggal_terima: rapikan(data?.tanggal_terima) ?? '',
    no_dokumen: rapikan(data?.no_dokumen) ?? '',
    foto_dokumen: data?.foto_dokumen || null
  }
  const errors = validasiBatch(isian, hariIni())
  if (!errors.pemasok_id) {
    const pemasok = await prisma.pemasok.findUnique({ where: { id: Number(isian.pemasok_id) } })
    if (!pemasok) errors.pemasok_id = 'Pilih pemasok'
  }
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)

  const [baru] = await prisma.$transaction([
    prisma.batch.create({
      data: {
        ...isian,
        bengkel_id: pengguna.bengkel_id,
        pemasok_id: Number(isian.pemasok_id),
        volume: Number(isian.volume),
        status: statusAwalBatch(Boolean(isian.foto_dokumen))
      }
    }),
    prisma.bengkel.update({ where: { id: pengguna.bengkel_id }, data: { terakhir_aktif: hariIni() } })
  ])
  return { ok: true, data: { id: baru.id, status: baru.status } }
}

// Batch milik bengkel perajin; milik bengkel lain dianggap tidak ada.
async function ambilBatchSaya(pengguna, id) {
  if (!Number.isInteger(id) || id < 1) return null
  const batch = await prisma.batch.findUnique({ where: { id }, include: SERTAKAN })
  if (!batch || batch.bengkel_id !== pengguna.bengkel_id) return null
  return batch
}

// Lengkapi dokumen: status menjadi Menunggu verifikasi, catatan lama dihapus (Bagian 8.8 aturan 4).
export async function lengkapiDokumen(pengguna, id, data) {
  const batch = await ambilBatchSaya(pengguna, id)
  if (!batch) return TIDAK_DITEMUKAN
  if (!['Dokumen dalam proses', 'Tidak valid'].includes(batch.status)) {
    return { ok: false, status: 409, pesan: 'Batch ini tidak perlu dilengkapi', errors: {} }
  }
  const isian = { no_dokumen: rapikan(data?.no_dokumen) ?? '', foto_dokumen: data?.foto_dokumen || null }
  const errors = validasiDokumen(isian)
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)
  await prisma.$transaction([
    prisma.batch.update({
      where: { id },
      data: { ...isian, status: 'Menunggu verifikasi', catatan_verifikasi: '' }
    }),
    prisma.bengkel.update({ where: { id: batch.bengkel_id }, data: { terakhir_aktif: hariIni() } })
  ])
  return { ok: true, data: { id } }
}

// Verifikasi oleh admin sesuai keputusan lembaga (Bagian 8.8 aturan 6–7).
export async function verifikasiBatch(id, data) {
  if (!Number.isInteger(id) || id < 1) return TIDAK_DITEMUKAN
  const batch = await prisma.batch.findUnique({ where: { id } })
  if (!batch) return TIDAK_DITEMUKAN
  if (batch.status !== 'Menunggu verifikasi') {
    return { ok: false, status: 409, pesan: 'Batch ini sudah diverifikasi', errors: {} }
  }
  const isian = { keputusan: rapikan(data?.keputusan) ?? '', catatan: rapikan(data?.catatan) ?? '' }
  const errors = validasiVerifikasi(isian)
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)
  await prisma.batch.update({
    where: { id },
    data: { status: isian.keputusan, catatan_verifikasi: isian.catatan }
  })
  return { ok: true, data: { id } }
}
