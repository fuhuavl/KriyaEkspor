// GET /api/auth/saya — data pengguna yang sedang masuk (FR-03). Semua role.
// Terhubung dengan:
//  - Alamat API: /api/auth/saya
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/page.js, komponen/HalamanTerlindungi.js
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/auth/saya — data pengguna yang sedang masuk (FR-03). Semua role.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request)
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    return berhasil(sesi.pengguna)
  } catch (galat) {
    return galatServer(galat)
  }
}
