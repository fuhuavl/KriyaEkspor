// GET /api/pesanan/[id] — detail pesanan dan progres per bengkel (FR-21). Admin, eksportir pemilik.
// PUT /api/pesanan/[id] — ubah pesanan selama Menunggu konfirmasi perajin (FR-20). Eksportir pemilik.
// Terhubung dengan:
//  - Alamat API: /api/pesanan/[id]
//  - Logika dan database ada di: layanan/pesanan.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/admin/pesanan/[id]/page.js, app/eksportir/pesanan/[id]/page.js,
//      app/eksportir/pesanan/[id]/ubah/page.js
import { detailPesanan, ubahPesanan } from '@/layanan/pesanan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/pesanan/[id] — detail pesanan dan progres per bengkel (FR-21). Admin, eksportir pemilik.
export async function GET(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['admin', 'eksportir'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await detailPesanan(sesi.pengguna, Number(params.id))
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}

// Handler PUT /api/pesanan/[id] — ubah pesanan selama Menunggu konfirmasi perajin (FR-20). Eksportir pemilik.
export async function PUT(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['eksportir'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await ubahPesanan(sesi.pengguna, Number(params.id), data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
