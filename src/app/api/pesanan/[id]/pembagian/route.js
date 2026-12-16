// GET /api/pesanan/[id]/pembagian — bengkel cocok, sisa kapasitas, penugasan aktif (FR-25). Admin.
// POST /api/pesanan/[id]/pembagian — simpan pembagian (FR-25). Admin.
import { dataPembagian, simpanPembagian } from '@/layanan/pesanan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/pesanan/[id]/pembagian — bengkel cocok, sisa kapasitas, penugasan aktif (FR-25). Admin.
export async function GET(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await dataPembagian(sesi.pengguna, Number(params.id))
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}

// Handler POST /api/pesanan/[id]/pembagian — simpan pembagian (FR-25). Admin.
export async function POST(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await simpanPembagian(sesi.pengguna, Number(params.id), data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
