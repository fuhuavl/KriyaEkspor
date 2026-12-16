// PUT /api/batch/[id]/dokumen — lengkapi dokumen (FR-16). Perajin pemilik.
import { lengkapiDokumen } from '@/layanan/batch.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler PUT /api/batch/[id]/dokumen — lengkapi dokumen (FR-16). Perajin pemilik.
export async function PUT(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await lengkapiDokumen(sesi.pengguna, Number(params.id), data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
