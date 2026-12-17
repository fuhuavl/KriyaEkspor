// Layanan Dashboard MOV (FR-30) dan Unduh Data JSON (FR-31). Hanya di server.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/dashboard/route.js, app/api/unduh/route.js
//  - Memakai: lib/prisma.js, lib/tanggal.js, aturan/indikator.js
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { hitungIndikatorMov } from '@/aturan/indikator.js'

// Empat indikator MOV dihitung dari data aplikasi saat ini (Bagian 8.15).
export async function dataDashboard() {
  const [bengkel, pesanan, penugasan, inspeksi] = await Promise.all([
    prisma.bengkel.findMany({ select: { id: true, terakhir_aktif: true } }),
    prisma.pesanan.findMany({ select: { id: true, tanggal_pesan: true, tanggal_kirim: true } }),
    prisma.penugasan.findMany({ select: { id: true, pesanan_id: true, bengkel_id: true, status: true } }),
    prisma.inspeksi.findMany({ select: { id: true, inspeksi_ke: true, hasil: true } })
  ])
  return { ok: true, data: hitungIndikatorMov({ bengkel, pesanan, penugasan, inspeksi }, hariIni()) }
}

// Semua tabel yang dipakai aplikasi untuk berkas JSON, tanpa password_hash dan token_sesi (Bagian 8.16).
export async function dataUnduh() {
  const [pengguna, bengkel, pemasok, desain, pesanan, penugasan, permintaan_bahan, inspeksi] = await Promise.all([
    prisma.pengguna.findMany({
      select: { id: true, username: true, nama: true, role: true, bengkel_id: true },
      orderBy: { id: 'asc' }
    }),
    prisma.bengkel.findMany({ orderBy: { id: 'asc' } }),
    prisma.pemasok.findMany({ orderBy: { id: 'asc' } }),
    prisma.desain.findMany({ orderBy: { id: 'asc' } }),
    prisma.pesanan.findMany({ orderBy: { id: 'asc' } }),
    prisma.penugasan.findMany({ orderBy: { id: 'asc' } }),
    prisma.permintaanBahan.findMany({ orderBy: { id: 'asc' } }),
    prisma.inspeksi.findMany({ orderBy: { id: 'asc' } })
  ])
  return {
    ok: true,
    namaBerkas: `kriyaekspor-data-${hariIni()}.json`,
    data: { pengguna, bengkel, pemasok, desain, pesanan, penugasan, permintaan_bahan, inspeksi }
  }
}
