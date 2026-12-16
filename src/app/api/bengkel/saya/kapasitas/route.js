// PUT /api/bengkel/saya/kapasitas — simpan kapasitas dan jumlah pekerja (FR-09). Perajin.
import { simpanKapasitas } from '@/layanan/bengkel.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler PUT /api/bengkel/saya/kapasitas — simpan kapasitas dan jumlah pekerja (FR-09). Perajin.
export async function PUT(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await simpanKapasitas(sesi.pengguna, data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
