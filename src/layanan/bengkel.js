// Layanan bengkel: profil (FR-08), buka/tutup order (FR-09) dan direktori (FR-22). Hanya di server.
// Mengembalikan { ok: true, data } atau { ok: false, status, pesan, errors }.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/bengkel/route.js,
//      app/api/bengkel/saya/order/route.js, app/api/bengkel/saya/route.js
//  - Memakai: lib/prisma.js, lib/tanggal.js, aturan/validasi.js, aturan/indikator.js
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { rapikan, validasiProfil } from '@/aturan/validasi.js'
import { lolosPertamaBengkel, penugasanAktif } from '@/aturan/indikator.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }

// Bengkel milik perajin beserta penugasannya.
async function ambilBengkelSaya(pengguna) {
  if (!pengguna.bengkel_id) return null
  return prisma.bengkel.findUnique({ where: { id: pengguna.bengkel_id }, include: { penugasan: true } })
}

// Data profil yang dikirim ke perajin pemilik bengkel.
function dataProfil(bengkel) {
  const { penugasan, ...profil } = bengkel
  return {
    ...profil,
    jumlah_aktif: penugasan.filter(penugasanAktif).length,
    jumlah_menunggu: penugasan.filter((isi) => isi.status === 'Menunggu konfirmasi').length,
    ada_penugasan_aktif: penugasan.some(penugasanAktif)
  }
}

// Mengambil profil bengkel milik perajin yang sedang login.
export async function profilBengkelSaya(pengguna) {
  const bengkel = await ambilBengkelSaya(pengguna)
  if (!bengkel) return TIDAK_DITEMUKAN
  return { ok: true, data: dataProfil(bengkel) }
}

// Menyimpan perubahan profil bengkel setelah divalidasi.
export async function simpanProfil(pengguna, data) {
  const bengkel = await ambilBengkelSaya(pengguna)
  if (!bengkel) return TIDAK_DITEMUKAN
  const isian = {
    nama: rapikan(data?.nama) ?? '',
    pemilik: rapikan(data?.pemilik) ?? '',
    lokasi: rapikan(data?.lokasi) ?? '',
    jenis_produk: rapikan(data?.jenis_produk) ?? '',
    no_hp: rapikan(data?.no_hp) ?? '',
    deskripsi: rapikan(data?.deskripsi) ?? ''
  }
  const errors = validasiProfil(isian, {
    adaPenugasanAktif: bengkel.penugasan.some(penugasanAktif),
    jenisProdukLama: bengkel.jenis_produk
  })
  if (Object.keys(errors).length > 0) return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
  const diperbarui = await prisma.bengkel.update({
    where: { id: bengkel.id },
    data: { ...isian, terakhir_aktif: hariIni() },
    include: { penugasan: true }
  })
  return { ok: true, data: dataProfil(diperbarui) }
}

// Buka atau tutup order. Saat tutup, eksportir tidak bisa memesan; pesanan yang sudah masuk tetap jalan.
export async function ubahStatusOrder(pengguna, data) {
  const bengkel = await ambilBengkelSaya(pengguna)
  if (!bengkel) return TIDAK_DITEMUKAN
  if (typeof data?.buka_order !== 'boolean') {
    return { ok: false, status: 400, pesan: 'Pilih buka atau tutup order', errors: { buka_order: 'Pilih buka atau tutup order' } }
  }
  const diperbarui = await prisma.bengkel.update({
    where: { id: bengkel.id },
    data: { buka_order: data.buka_order, terakhir_aktif: hariIni() },
    include: { penugasan: true }
  })
  return { ok: true, data: dataProfil(diperbarui) }
}

// Direktori bengkel untuk eksportir: status open/close order, jumlah desain dan lolos inspeksi pertama.
export async function daftarDirektori() {
  const [semuaBengkel, penugasan, inspeksi] = await Promise.all([
    prisma.bengkel.findMany({ orderBy: { id: 'asc' }, include: { _count: { select: { desain: true } } } }),
    prisma.penugasan.findMany({ select: { id: true, bengkel_id: true } }),
    prisma.inspeksi.findMany({ select: { penugasan_id: true, inspeksi_ke: true, hasil: true } })
  ])
  const data = semuaBengkel.map((bengkel) => ({
    id: bengkel.id,
    nama: bengkel.nama,
    lokasi: bengkel.lokasi,
    jenis_produk: bengkel.jenis_produk,
    deskripsi: bengkel.deskripsi,
    buka_order: bengkel.buka_order,
    jumlah_desain: bengkel._count.desain,
    lolos_inspeksi_pertama: lolosPertamaBengkel({ penugasan, inspeksi }, bengkel.id)
  }))
  return { ok: true, data }
}
