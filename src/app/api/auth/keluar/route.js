// POST /api/auth/keluar — logout, menghapus token dan cookie (FR-02). Semua role.
// Terhubung dengan:
//  - Alamat API: /api/auth/keluar
//  - Logika dan database ada di: layanan/auth.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: komponen/Layout.js
import { keluar } from '@/layanan/auth.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { hapusCookieSesi, wajibMasuk } from '@/lib/sesi.js'

// Handler POST /api/auth/keluar — logout, menghapus token dan cookie (FR-02). Semua role.
export async function POST(request) {
  try {
    const sesi = await wajibMasuk(request)
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    await keluar(sesi.pengguna.id)
    return hapusCookieSesi(berhasil(null))
  } catch (galat) {
    return galatServer(galat)
  }
}
