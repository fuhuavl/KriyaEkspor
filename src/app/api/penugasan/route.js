// GET /api/penugasan — penugasan bengkel sendiri (FR-10). Perajin.
import { daftarPenugasan } from '@/layanan/penugasan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/penugasan — penugasan bengkel sendiri (FR-10). Perajin.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await daftarPenugasan(sesi.pengguna)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
