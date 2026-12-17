// GET /api/pesanan — daftar pesanan dengan status dihitung, filter ?status= (FR-21, FR-24).
//   Admin melihat semua, eksportir hanya miliknya.
// POST /api/pesanan — buat pesanan (FR-19). Eksportir.
// Terhubung dengan:
//  - Alamat API: /api/pesanan
//  - Logika dan database ada di: layanan/pesanan.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/admin/pesanan/page.js, app/eksportir/page.js,
//      app/eksportir/pesanan/baru/page.js
import { buatPesanan, daftarPesanan } from '@/layanan/pesanan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/pesanan — daftar pesanan dengan status dihitung, filter ?status= (FR-21, FR-24).
// Admin melihat semua, eksportir hanya miliknya.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin', 'eksportir'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const status = request.nextUrl.searchParams.get('status')
    const hasil = await daftarPesanan(sesi.pengguna, status)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}

// Handler POST /api/pesanan — buat pesanan (FR-19). Eksportir.
export async function POST(request) {
  try {
    const sesi = await wajibMasuk(request, ['eksportir'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await buatPesanan(sesi.pengguna, data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
