// PUT /api/pesanan/[id]/harga — eksportir menyetujui atau menolak harga dari perajin. Eksportir pemilik.
// Body: { setuju: true atau false }.
// Terhubung dengan:
//  - Alamat API: /api/pesanan/[id]/harga
//  - Logika dan database ada di: layanan/pesanan.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/eksportir/pesanan/[id]/page.js
import { putusanHarga } from '@/layanan/pesanan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler PUT /api/pesanan/[id]/harga.
export async function PUT(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['eksportir'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    let data = {}
    try {
      data = await request.json()
    } catch {
      return gagal(400, 'Data tidak valid')
    }
    if (typeof data?.setuju !== 'boolean') return gagal(400, 'Putusan harga tidak valid')
    const hasil = await putusanHarga(sesi.pengguna, Number(params.id), data.setuju)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
