// Layanan penugasan perajin: daftar, detail, pilih batch, status produksi, harga pokok
// (FR-10 sampai FR-14) dan ringkasan margin (FR-18). Hanya di server. Penugasan bengkel lain dianggap tidak ada.
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { bilanganBulat, rapikan, validasiHargaPokok, validasiStatusProduksi } from '@/aturan/validasi.js'
import { cekStatusProduksi } from '@/aturan/status.js'
import { ringkasanMargin } from '@/aturan/indikator.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }
const SUDAH_LOLOS = { ok: false, status: 409, pesan: 'Penugasan sudah lolos inspeksi dan tidak bisa diubah', errors: {} }

// Membungkus errors validasi menjadi jawaban gagal (status 400) dengan pesan error pertama.
function gagalValidasi(errors) {
  return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
}

const SERTAKAN = {
  pesanan: {
    select: {
      id: true,
      nama_produk: true,
      jenis_produk: true,
      spesifikasi: true,
      tenggat: true,
      harga_per_unit: true,
      desain: { select: { id: true, nama: true, foto: true } }
    }
  },
  bengkel: { select: { nama: true } },
  batch: { select: { id: true, jenis_bahan: true, tanggal_terima: true, status: true } },
  inspeksi: { orderBy: { inspeksi_ke: 'asc' } }
}

// Penugasan milik bengkel perajin yang sedang masuk.
async function ambilPenugasan(pengguna, id) {
  if (!Number.isInteger(id) || id < 1 || !pengguna.bengkel_id) return null
  const penugasan = await prisma.penugasan.findUnique({ where: { id }, include: SERTAKAN })
  if (!penugasan || penugasan.bengkel_id !== pengguna.bengkel_id) return null
  return penugasan
}

// Data untuk bengkel pemilik: harga pokok boleh ikut, gambar desain boleh ikut karena bengkel ini
// ditugaskan pada pesanan tersebut (Bagian 8.10 langkah 5, Bagian 13.2 aturan 6).
function dataPenugasan(penugasan) {
  return {
    id: penugasan.id,
    pesanan_id: penugasan.pesanan_id,
    nama_bengkel: penugasan.bengkel.nama,
    jumlah: penugasan.jumlah,
    status: penugasan.status,
    catatan: penugasan.catatan,
    batch_id: penugasan.batch_id,
    batch: penugasan.batch,
    harga_pokok_per_unit: penugasan.harga_pokok_per_unit,
    pesanan: penugasan.pesanan,
    inspeksi: penugasan.inspeksi.map((inspeksi) => {
      const { petugas_id, ...isi } = inspeksi
      return isi
    })
  }
}

// Simpan perubahan penugasan dan tanggal terakhir aktif bengkel dalam satu transaksi (Bagian 8.7 aturan 8).
async function simpanDanTandaiAktif(penugasan, data) {
  await prisma.$transaction([
    prisma.penugasan.update({ where: { id: penugasan.id }, data }),
    prisma.bengkel.update({ where: { id: penugasan.bengkel_id }, data: { terakhir_aktif: hariIni() } })
  ])
  return { ok: true, data: { id: penugasan.id } }
}

// Daftar penugasan bengkel sendiri, tenggat paling dekat lebih dulu (Bagian 8.7 aturan 1).
export async function daftarPenugasan(pengguna) {
  if (!pengguna.bengkel_id) return { ok: true, data: [] }
  const semua = await prisma.penugasan.findMany({
    where: { bengkel_id: pengguna.bengkel_id },
    include: { pesanan: { select: { nama_produk: true, tenggat: true } } }
  })
  const data = semua
    .map((penugasan) => ({
      id: penugasan.id,
      pesanan_id: penugasan.pesanan_id,
      nama_produk: penugasan.pesanan.nama_produk,
      tenggat: penugasan.pesanan.tenggat,
      jumlah: penugasan.jumlah,
      status: penugasan.status,
      batch_id: penugasan.batch_id
    }))
    .sort((a, b) => a.tenggat.localeCompare(b.tenggat) || a.id - b.id)
  return { ok: true, data }
}

// Detail satu penugasan milik bengkel perajin yang login.
export async function detailPenugasan(pengguna, id) {
  const penugasan = await ambilPenugasan(pengguna, id)
  if (!penugasan) return TIDAK_DITEMUKAN
  return { ok: true, data: dataPenugasan(penugasan) }
}

// Pilih batch: harus milik bengkel yang sama dan penugasan belum Lolos inspeksi (FR-12).
export async function pilihBatch(pengguna, id, data) {
  const penugasan = await ambilPenugasan(pengguna, id)
  if (!penugasan) return TIDAK_DITEMUKAN
  if (penugasan.status === 'Lolos inspeksi') return SUDAH_LOLOS
  const batchId = rapikan(data?.batch_id)
  const batch = bilanganBulat(batchId, 1, Number.MAX_SAFE_INTEGER)
    ? await prisma.batch.findUnique({ where: { id: Number(batchId) } })
    : null
  if (!batch || batch.bengkel_id !== penugasan.bengkel_id) {
    return gagalValidasi({ batch_id: 'Batch tidak ditemukan untuk bengkel ini' })
  }
  return simpanDanTandaiAktif(penugasan, { batch_id: batch.id })
}

// Update status produksi dan catatan (FR-13). Juga dipakai saat draf dikirim (Tahap 5).
export async function ubahStatusProduksi(pengguna, id, data) {
  const penugasan = await ambilPenugasan(pengguna, id)
  if (!penugasan) return TIDAK_DITEMUKAN
  const statusBaru = rapikan(data?.status)
  const masalah = cekStatusProduksi(penugasan, statusBaru)
  if (masalah && masalah.kode === 409) return { ok: false, status: 409, pesan: masalah.pesan, errors: {} }
  if (masalah) return gagalValidasi({ status: masalah.pesan })
  const isian = { catatan: rapikan(data?.catatan) ?? '' }
  const errors = validasiStatusProduksi(isian)
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)
  return simpanDanTandaiAktif(penugasan, { status: statusBaru, catatan: isian.catatan })
}

// Harga pokok per unit; bisa diubah kapan saja (Bagian 8.7 aturan 7).
export async function simpanHargaPokok(pengguna, id, data) {
  const penugasan = await ambilPenugasan(pengguna, id)
  if (!penugasan) return TIDAK_DITEMUKAN
  const errors = validasiHargaPokok(data || {})
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)
  return simpanDanTandaiAktif(penugasan, { harga_pokok_per_unit: Number(rapikan(data.harga_pokok_per_unit)) })
}

// Ringkasan margin bengkel sendiri (FR-18, Bagian 8.13).
export async function marginBengkel(pengguna) {
  if (!pengguna.bengkel_id) return { ok: true, data: { baris: [], rataRata: null } }
  const semua = await prisma.penugasan.findMany({
    where: { bengkel_id: pengguna.bengkel_id },
    orderBy: { id: 'asc' },
    include: { pesanan: { select: { id: true, nama_produk: true, harga_per_unit: true } } }
  })
  const { baris, rataRata } = ringkasanMargin(semua, semua.map((penugasan) => penugasan.pesanan))
  const data = baris.map((isi, urutan) => ({
    ...isi,
    pesanan_id: semua[urutan].pesanan_id,
    nama_produk: semua[urutan].pesanan.nama_produk,
    jumlah: semua[urutan].jumlah,
    harga_per_unit: semua[urutan].pesanan.harga_per_unit,
    harga_pokok_per_unit: semua[urutan].harga_pokok_per_unit
  }))
  return { ok: true, data: { baris: data, rataRata } }
}
