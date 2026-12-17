// GET /api/dashboard — enam indikator MOV (FR-30). Admin.
// Terhubung dengan:
//  - Alamat API: /api/dashboard
//  - Logika dan database ada di: layanan/dashboard.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/admin/page.js
import { dataDashboard } from '@/layanan/dashboard.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/dashboard — enam indikator MOV (FR-30). Admin.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await dataDashboard()
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
