// Layanan Dashboard MOV (FR-30) dan Unduh Data JSON (FR-31). Hanya di server.
// Dashboard hanya mengirim angka indikator, tanpa nama bengkel dan harga pokok per bengkel.
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { hitungIndikatorMov } from '@/aturan/indikator.js'

// Enam indikator MOV dihitung dari data aplikasi saat ini (Bagian 8.15).
export async function dataDashboard() {
  const [bengkel, pesanan, penugasan, batch, inspeksi] = await Promise.all([
    prisma.bengkel.findMany({ select: { id: true, terakhir_aktif: true } }),
    prisma.pesanan.findMany({ select: { id: true, harga_per_unit: true, tanggal_pesan: true, tanggal_kirim: true } }),
    prisma.penugasan.findMany({ select: { id: true, pesanan_id: true, bengkel_id: true, jumlah: true, harga_pokok_per_unit: true } }),
    prisma.batch.findMany({ select: { id: true, status: true } }),
    prisma.inspeksi.findMany({ select: { id: true, inspeksi_ke: true, hasil: true } })
  ])
  return { ok: true, data: hitungIndikatorMov({ bengkel, pesanan, penugasan, batch, inspeksi }, hariIni()) }
}

// Semua tabel untuk berkas JSON, tanpa password_hash dan token_sesi (Bagian 8.16).
export async function dataUnduh() {
  const [pengguna, bengkel, pemasok, desain, pesanan, penugasan, batch, inspeksi] = await Promise.all([
    prisma.pengguna.findMany({
      select: { id: true, username: true, nama: true, role: true, bengkel_id: true },
      orderBy: { id: 'asc' }
    }),
    prisma.bengkel.findMany({ orderBy: { id: 'asc' } }),
    prisma.pemasok.findMany({ orderBy: { id: 'asc' } }),
    prisma.desain.findMany({ orderBy: { id: 'asc' } }),
    prisma.pesanan.findMany({ orderBy: { id: 'asc' } }),
    prisma.penugasan.findMany({ orderBy: { id: 'asc' } }),
    prisma.batch.findMany({ orderBy: { id: 'asc' } }),
    prisma.inspeksi.findMany({ orderBy: { id: 'asc' } })
  ])
  return {
    ok: true,
    namaBerkas: `kriyaekspor-data-${hariIni()}.json`,
    data: { pengguna, bengkel, pemasok, desain, pesanan, penugasan, batch, inspeksi }
  }
}
