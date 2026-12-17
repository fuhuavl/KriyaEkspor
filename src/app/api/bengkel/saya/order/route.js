// PUT /api/bengkel/saya/order — buka atau tutup order, data { buka_order: true|false }. Perajin.
// Terhubung dengan:
//  - Alamat API: /api/bengkel/saya/order
//  - Logika dan database ada di: layanan/bengkel.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/perajin/profil/page.js
import { ubahStatusOrder } from '@/layanan/bengkel.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler PUT /api/bengkel/saya/order.
export async function PUT(request) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await ubahStatusOrder(sesi.pengguna, data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
