// PUT /api/pemasok/[id] — ubah status dokumen pemasok (FR-29). Admin.
import { ubahStatusPemasok } from '@/layanan/pemasok.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler PUT /api/pemasok/[id] — ubah status dokumen pemasok (FR-29). Admin.
export async function PUT(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await ubahStatusPemasok(Number(params.id), data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
