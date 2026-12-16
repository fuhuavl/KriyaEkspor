// PUT /api/penugasan/[id]/status — update status produksi, juga dipakai draf (FR-13). Perajin pemilik.
import { ubahStatusProduksi } from '@/layanan/penugasan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler PUT /api/penugasan/[id]/status — update status produksi, juga dipakai draf (FR-13). Perajin pemilik.
export async function PUT(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await ubahStatusProduksi(sesi.pengguna, Number(params.id), data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
