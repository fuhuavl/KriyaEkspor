// PUT /api/permintaan-bahan/[id] — teruskan permintaan ke pemasok, data { pemasok_id, catatan }. Admin.
import { teruskanPermintaan } from '@/layanan/permintaan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler PUT /api/permintaan-bahan/[id].
export async function PUT(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await teruskanPermintaan(Number(params.id), data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
