// GET /api/desain — perajin: desain miliknya dengan gambar; eksportir: katalog dengan gambar (FR-17, FR-23).
// POST /api/desain — tambah desain (FR-17). Perajin.
// Terhubung dengan:
//  - Alamat API: /api/desain
//  - Logika dan database ada di: layanan/desain.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/eksportir/ (2 file), app/perajin/ (2 file)
import { daftarDesain, tambahDesain } from '@/layanan/desain.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/desain — perajin: desain miliknya dengan gambar; eksportir: katalog dengan gambar (FR-17, FR-23).
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin', 'eksportir'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await daftarDesain(sesi.pengguna)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}

// Handler POST /api/desain — tambah desain (FR-17). Perajin.
export async function POST(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await tambahDesain(sesi.pengguna, data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
