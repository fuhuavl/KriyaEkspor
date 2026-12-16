// GET /api/dashboard — enam indikator MOV (FR-30). Admin.
import { dataDashboard } from '@/layanan/dashboard.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/dashboard — enam indikator MOV (FR-30). Admin.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await dataDashboard()
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
