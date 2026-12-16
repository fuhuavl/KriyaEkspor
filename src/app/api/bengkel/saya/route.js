// GET /api/bengkel/saya — profil, kapasitas, unit terpakai, sisa kapasitas (FR-08, FR-09).
// PUT /api/bengkel/saya — simpan profil (FR-08). Perajin.
import { profilBengkelSaya, simpanProfil } from '@/layanan/bengkel.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/bengkel/saya — profil, kapasitas, unit terpakai, sisa kapasitas (FR-08, FR-09).
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await profilBengkelSaya(sesi.pengguna)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}

// Handler PUT /api/bengkel/saya — simpan profil (FR-08). Perajin.
export async function PUT(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await simpanProfil(sesi.pengguna, data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
