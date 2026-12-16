// GET /api/pengiriman — pesanan Dalam produksi dan Siap dikirim dengan status per bengkel (FR-28). Admin.
import { daftarPengiriman } from '@/layanan/pesanan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/pengiriman — pesanan Dalam produksi dan Siap dikirim dengan status per bengkel (FR-28). Admin.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await daftarPengiriman()
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
