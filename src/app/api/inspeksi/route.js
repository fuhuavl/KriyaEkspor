// GET /api/inspeksi — penugasan berstatus Selesai produksi (FR-27). Admin.
// POST /api/inspeksi — simpan inspeksi, juga dipakai draf (FR-27). Admin.
// Terhubung dengan:
//  - Alamat API: /api/inspeksi
//  - Logika dan database ada di: layanan/inspeksi.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/admin/inspeksi/[penugasanId]/page.js, app/admin/inspeksi/page.js,
//      lib/draf.js
import { daftarMenungguInspeksi, simpanInspeksi } from '@/layanan/inspeksi.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/inspeksi — penugasan berstatus Selesai produksi (FR-27). Admin.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await daftarMenungguInspeksi()
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}

// Handler POST /api/inspeksi — simpan inspeksi, juga dipakai draf (FR-27). Admin.
export async function POST(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await simpanInspeksi(sesi.pengguna, data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
