// GET /api/penugasan/[id] — detail, gambar desain, riwayat inspeksi, harga pokok (FR-11). Perajin pemilik.
// Terhubung dengan:
//  - Alamat API: /api/penugasan/[id]
//  - Logika dan database ada di: layanan/penugasan.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/perajin/penugasan/[id]/page.js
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
