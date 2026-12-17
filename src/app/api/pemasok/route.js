// GET /api/pemasok — daftar pemasok (FR-29). Admin, perajin.
// POST /api/pemasok — tambah pemasok (FR-29). Admin.
// Terhubung dengan:
//  - Alamat API: /api/pemasok
//  - Logika dan database ada di: layanan/pemasok.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/admin/pemasok/page.js, app/admin/permintaan/page.js
import { daftarPemasok, tambahPemasok } from '@/layanan/pemasok.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/pemasok — daftar pemasok (FR-29). Admin, perajin.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin', 'perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await daftarPemasok()
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}

// Handler POST /api/pemasok — tambah pemasok (FR-29). Admin.
export async function POST(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await tambahPemasok(data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
