// POST /api/reset — Reset Data Demo (FR-07). Tanpa sesi (asumsi A24).
// Terhubung dengan:
//  - Alamat API: /api/reset
//  - Logika dan database ada di: layanan/reset.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/login/page.js
import { resetDataDemo } from '@/layanan/reset.js'
import { berhasil, galatServer } from '@/lib/respon.js'
import { hapusCookieSesi } from '@/lib/sesi.js'

// Handler POST /api/reset — Reset Data Demo (FR-07). Tanpa sesi (asumsi A24).
export async function POST() {
  try {
    await resetDataDemo()
    return hapusCookieSesi(berhasil(null))
  } catch (galat) {
    return galatServer(galat)
  }
}
