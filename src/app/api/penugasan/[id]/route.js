// GET /api/penugasan/[id] — detail, gambar desain, riwayat inspeksi, harga pokok (FR-11). Perajin pemilik.
import { detailPenugasan } from '@/layanan/penugasan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/penugasan/[id] — detail, gambar desain, riwayat inspeksi, harga pokok (FR-11). Perajin pemilik.
export async function GET(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await detailPenugasan(sesi.pengguna, Number(params.id))
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
