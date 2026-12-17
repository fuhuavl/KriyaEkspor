// PUT /api/pesanan/[id]/diterima — eksportir menandai barang sudah diterima. Eksportir pemilik.
// Terhubung dengan:
//  - Alamat API: /api/pesanan/[id]/diterima
//  - Logika dan database ada di: layanan/pesanan.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/eksportir/pesanan/[id]/page.js
import { barangDiterima } from '@/layanan/pesanan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler PUT /api/pesanan/[id]/diterima.
export async function PUT(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['eksportir'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await barangDiterima(sesi.pengguna, Number(params.id))
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
