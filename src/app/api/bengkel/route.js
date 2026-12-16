// GET /api/bengkel — direktori bengkel tanpa angka kapasitas dan harga pokok (FR-22). Eksportir.
import { daftarDirektori } from '@/layanan/bengkel.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/bengkel — direktori bengkel tanpa angka kapasitas dan harga pokok (FR-22). Eksportir.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['eksportir'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await daftarDirektori()
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
