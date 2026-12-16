// POST /api/pesanan/[id]/pengiriman — catat pengiriman (FR-28). Admin.
import { catatPengiriman } from '@/layanan/pesanan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler POST /api/pesanan/[id]/pengiriman — catat pengiriman (FR-28). Admin.
export async function POST(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await catatPengiriman(Number(params.id), data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
