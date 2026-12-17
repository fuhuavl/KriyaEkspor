// Layanan inspeksi mutu (FR-27): daftar penugasan Selesai produksi dan simpan inspeksi.
// Hanya di server. Harga pokok tidak pernah ikut dikirim ke admin.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/inspeksi/route.js
//  - Memakai: lib/prisma.js, lib/tanggal.js, aturan/validasi.js, aturan/status.js, aturan/nilai.js
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { rapikan } from '@/aturan/validasi.js'
import { cekInspeksi, hasilChecklist } from '@/aturan/status.js'
import { BUTIR_INSPEKSI } from '@/aturan/nilai.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }

// Penugasan yang menunggu inspeksi: bengkel, produk, jumlah, batch, inspeksi ke berapa (Bagian 8.9 langkah 1).
export async function daftarMenungguInspeksi() {
  const semua = await prisma.penugasan.findMany({
    where: { status: 'Selesai produksi' },
    orderBy: { id: 'asc' },
    select: {
      id: true,
      pesanan_id: true,
      jumlah: true,
      foto_hasil: true,
      catatan: true,
      bengkel: { select: { id: true, nama: true, lokasi: true } },
      pesanan: { select: { nama_produk: true, spesifikasi: true } },
      _count: { select: { inspeksi: true } }
    }
  })
  const data = semua.map(({ _count, ...penugasan }) => ({ ...penugasan, inspeksi_ke: _count.inspeksi + 1 }))
  return { ok: true, data }
}

// Simpan inspeksi dan ubah status penugasan dalam satu transaksi (Bagian 8.9 langkah 5 dan 6).
// Juga dipakai saat draf inspeksi dikirim (Tahap 5).
export async function simpanInspeksi(pengguna, data) {
  const id = Number(rapikan(data?.penugasan_id))
  if (!Number.isInteger(id) || id < 1) return TIDAK_DITEMUKAN
  const isian = { catatan: rapikan(data?.catatan) ?? '', foto: null }
  for (const butir of BUTIR_INSPEKSI) isian[butir.nama] = data?.[butir.nama]

  return prisma.$transaction(async (tx) => {
    const penugasan = await tx.penugasan.findUnique({ where: { id }, select: { id: true, status: true } })
    if (!penugasan) return TIDAK_DITEMUKAN
    const masalah = cekInspeksi(penugasan, isian)
    if (masalah) return { ok: false, status: masalah.kode, pesan: masalah.pesan, errors: masalah.errors }
    const jumlahSebelumnya = await tx.inspeksi.count({ where: { penugasan_id: id } })
    const hasil = hasilChecklist(isian)
    const baru = await tx.inspeksi.create({
      data: {
        ...isian,
        penugasan_id: id,
        inspeksi_ke: jumlahSebelumnya + 1,
        hasil,
        tanggal: hariIni(),
        petugas_id: pengguna.id
      }
    })
    await tx.penugasan.update({
      where: { id },
      data: { status: hasil === 'Lolos' ? 'Lolos inspeksi' : 'Perlu perbaikan' }
    })
    return { ok: true, data: { id: baru.id, inspeksi_ke: baru.inspeksi_ke, hasil } }
  })
}
