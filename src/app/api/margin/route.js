// GET /api/margin — ringkasan margin bengkel sendiri (FR-18). Perajin.
import { marginBengkel } from '@/layanan/penugasan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/margin — ringkasan margin bengkel sendiri (FR-18). Perajin.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await marginBengkel(sesi.pengguna)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
