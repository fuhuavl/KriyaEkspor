// PUT /api/pemasok/[id] — ubah status dokumen pemasok (FR-29). Admin.
// Terhubung dengan:
//  - Alamat API: /api/pemasok/[id]
//  - Logika dan database ada di: layanan/pemasok.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/admin/pemasok/page.js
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
