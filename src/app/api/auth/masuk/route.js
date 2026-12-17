// POST /api/auth/masuk — login, membuat cookie sesi (FR-01). Tanpa sesi.
// Terhubung dengan:
//  - Alamat API: /api/auth/masuk
//  - Logika dan database ada di: layanan/auth.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/login/page.js
import { masuk } from '@/layanan/auth.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { pasangCookieSesi } from '@/lib/sesi.js'

// Handler POST /api/auth/masuk — login, membuat cookie sesi (FR-01). Tanpa sesi.
export async function POST(request) {
  try {
    const data = await request.json().catch(() => ({}))
    const hasil = await masuk(data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return pasangCookieSesi(berhasil(hasil.data.pengguna), hasil.data.token)
  } catch (galat) {
    return galatServer(galat)
  }
}
