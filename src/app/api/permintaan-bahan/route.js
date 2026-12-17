// GET /api/permintaan-bahan — daftar permintaan bahan dari perajin. Admin.
// Terhubung dengan:
//  - Alamat API: /api/permintaan-bahan
//  - Logika dan database ada di: layanan/permintaan.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/admin/permintaan/page.js
import { daftarPermintaan } from '@/layanan/permintaan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/permintaan-bahan.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await daftarPermintaan()
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
