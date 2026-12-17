// PUT /api/penugasan/[id]/aksi — aksi perajin pada pesanan masuk: terima, tolak, minta_bahan,
// bahan_diterima, selesai, kirim. Juga dipakai draf offline. Perajin pemilik.
// Terhubung dengan:
//  - Alamat API: /api/penugasan/[id]/aksi
//  - Logika dan database ada di: layanan/penugasan.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/perajin/penugasan/[id]/page.js, lib/draf.js
import { aksiPenugasan } from '@/layanan/penugasan.js'
import { berhasil, gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

// Handler PUT /api/penugasan/[id]/aksi.
export async function PUT(request, { params }) {
  try {
    const sesi = await wajibMasuk(request, ['perajin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const data = await request.json().catch(() => ({}))
    const hasil = await aksiPenugasan(sesi.pengguna, Number(params.id), data)
    if (!hasil.ok) return gagal(hasil.status, hasil.pesan, hasil.errors)
    return berhasil(hasil.data)
  } catch (galat) {
    return galatServer(galat)
  }
}
