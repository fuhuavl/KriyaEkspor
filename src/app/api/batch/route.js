// GET /api/batch — daftar batch: perajin miliknya, admin dengan ?status= (FR-15, FR-26).
// POST /api/batch — catat batch, juga dipakai draf (FR-15). Perajin.
import { catatBatch, daftarBatch } from '@/layanan/batch.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/batch — daftar batch: perajin miliknya, admin dengan ?status= (FR-15, FR-26).
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin', 'admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await daftarBatch(sesi.pengguna, request.nextUrl.searchParams.get('status'))
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}

// Handler POST /api/batch — catat batch, juga dipakai draf (FR-15). Perajin.
export async function POST(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await catatBatch(sesi.pengguna, data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
