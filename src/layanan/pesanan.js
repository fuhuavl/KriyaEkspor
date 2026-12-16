// Layanan pesanan: daftar, detail dengan progres, buat, ubah (FR-19, FR-20, FR-21, FR-24)
// dan pembagian ke bengkel (FR-25). Hanya di server. Harga pokok tidak pernah ikut dikirim.
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { rapikan, validasiPesanan } from '@/aturan/validasi.js'
import { cekPembagian, statusPesanan } from '@/aturan/status.js'
import { hitungSisaKapasitas, penugasanAktif } from '@/aturan/indikator.js'
import { STATUS_PESANAN } from '@/aturan/nilai.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }

const SERTAKAN = {
  eksportir: { select: { nama: true } },
  desain: { select: { id: true, nama: true } },
  penugasan: {
    orderBy: { id: 'asc' },
    include: {
      bengkel: { select: { nama: true, lokasi: true } },
      batch: { select: { status: true } },
      inspeksi: { select: { inspeksi_ke: true, hasil: true } }
    }
  }
}

// Ringkasan untuk tabel daftar pesanan.
function ringkasan(pesanan) {
  return {
    id: pesanan.id,
    nama_produk: pesanan.nama_produk,
    jenis_produk: pesanan.jenis_produk,
    jumlah: pesanan.jumlah,
    harga_per_unit: pesanan.harga_per_unit,
    tenggat: pesanan.tenggat,
    tanggal_pesan: pesanan.tanggal_pesan,
    tanggal_kirim: pesanan.tanggal_kirim,
    eksportir: pesanan.eksportir.nama,
    status: statusPesanan(pesanan, pesanan.penugasan)
  }
}

// Satu baris tabel progres per bengkel, tanpa harga pokok.
function barisProgres(penugasan) {
  const terakhir = [...penugasan.inspeksi].sort((a, b) => b.inspeksi_ke - a.inspeksi_ke)[0]
  return {
    id: penugasan.id,
    bengkel_id: penugasan.bengkel_id,
    nama_bengkel: penugasan.bengkel.nama,
    lokasi: penugasan.bengkel.lokasi,
    jumlah: penugasan.jumlah,
    status: penugasan.status,
    inspeksi_terakhir: terakhir ? terakhir.hasil : null,
    status_batch: penugasan.batch ? penugasan.batch.status : null
  }
}

function detail(pesanan) {
  return {
    ...ringkasan(pesanan),
    spesifikasi: pesanan.spesifikasi,
    keterangan_kirim: pesanan.keterangan_kirim,
    desain: pesanan.desain,
    progres: pesanan.penugasan.map(barisProgres)
  }
}

// Isian pesanan yang sudah dirapikan.
function rapikanIsian(data) {
  return {
    nama_produk: rapikan(data?.nama_produk) ?? '',
    jenis_produk: rapikan(data?.jenis_produk) ?? '',
    spesifikasi: rapikan(data?.spesifikasi) ?? '',
    jumlah: rapikan(data?.jumlah) ?? '',
    harga_per_unit: rapikan(data?.harga_per_unit) ?? '',
    tenggat: rapikan(data?.tenggat) ?? ''
  }
}

function keData(isian) {
  return { ...isian, jumlah: Number(isian.jumlah), harga_per_unit: Number(isian.harga_per_unit) }
}

// Admin melihat semua pesanan, eksportir hanya miliknya. status kosong = Semua.
export async function daftarPesanan(pengguna, status) {
  const semua = await prisma.pesanan.findMany({
    where: pengguna.role === 'eksportir' ? { eksportir_id: pengguna.id } : {},
    include: SERTAKAN,
    orderBy: { id: 'desc' }
  })
  const data = semua.map(ringkasan)
  if (STATUS_PESANAN.includes(status)) {
    return { ok: true, data: data.filter((pesanan) => pesanan.status === status) }
  }
  return { ok: true, data }
}

// Pesanan yang boleh dibuka pengguna; milik eksportir lain dianggap tidak ada.
async function ambilPesanan(pengguna, id) {
  if (!Number.isInteger(id) || id < 1) return null
  const pesanan = await prisma.pesanan.findUnique({ where: { id }, include: SERTAKAN })
  if (!pesanan) return null
  if (pengguna.role === 'eksportir' && pesanan.eksportir_id !== pengguna.id) return null
  return pesanan
}

export async function detailPesanan(pengguna, id) {
  const pesanan = await ambilPesanan(pengguna, id)
  if (!pesanan) return TIDAK_DITEMUKAN
  return { ok: true, data: detail(pesanan) }
}

// Pesanan baru: tanggal pesan hari ini dan langsung Menunggu pembagian (Bagian 8.4 aturan 2).
export async function buatPesanan(pengguna, data) {
  const isian = rapikanIsian(data)
  const errors = validasiPesanan(isian, hariIni())
  if (Object.keys(errors).length > 0) {
    return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
  }
  const baru = await prisma.pesanan.create({
    data: { ...keData(isian), eksportir_id: pengguna.id, tanggal_pesan: hariIni() }
  })
  return { ok: true, data: { id: baru.id } }
}

// Ubah hanya selama Menunggu pembagian (Bagian 8.4 aturan 3, asumsi A10).
export async function ubahPesanan(pengguna, id, data) {
  const pesanan = await ambilPesanan(pengguna, id)
  if (!pesanan) return TIDAK_DITEMUKAN
  if (statusPesanan(pesanan, pesanan.penugasan) !== 'Menunggu pembagian') {
    return { ok: false, status: 409, pesan: 'Pesanan sudah dibagi ke bengkel dan tidak bisa diubah', errors: {} }
  }
  const isian = rapikanIsian(data)
  const errors = validasiPesanan(isian, hariIni())
  if (Object.keys(errors).length > 0) {
    return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
  }
  await prisma.pesanan.update({ where: { id }, data: keData(isian) })
  return { ok: true, data: { id } }
}

// Bengkel yang cocok untuk dibagi: jenis produk sama dengan pesanan (Bagian 8.5 aturan 2).
async function kandidatPembagian(db, jenisProduk) {
  const [semuaBengkel, penugasan] = await Promise.all([
    db.bengkel.findMany({ where: { jenis_produk: jenisProduk }, orderBy: { id: 'asc' } }),
    db.penugasan.findMany({ select: { bengkel_id: true, jumlah: true, status: true } })
  ])
  return semuaBengkel.map((bengkel) => ({
    id: bengkel.id,
    nama: bengkel.nama,
    lokasi: bengkel.lokasi,
    sisa_kapasitas: Math.max(hitungSisaKapasitas(bengkel, penugasan), 0),
    penugasan_aktif: penugasan.filter((isi) => isi.bengkel_id === bengkel.id && penugasanAktif(isi)).length
  }))
}

export async function dataPembagian(pengguna, id) {
  const pesanan = await ambilPesanan(pengguna, id)
  if (!pesanan) return TIDAK_DITEMUKAN
  const data = ringkasan(pesanan)
  return { ok: true, data: { pesanan: data, kandidat: await kandidatPembagian(prisma, pesanan.jenis_produk) } }
}

// Simpan pembagian: satu penugasan Belum mulai per bengkel dengan isian > 0, dalam satu transaksi.
export async function simpanPembagian(pengguna, id, data) {
  if (!Number.isInteger(id) || id < 1) return TIDAK_DITEMUKAN
  const daftarJumlah = data?.jumlah && typeof data.jumlah === 'object' ? data.jumlah : {}
  return prisma.$transaction(async (tx) => {
    const pesanan = await tx.pesanan.findUnique({ where: { id }, include: { penugasan: true } })
    if (!pesanan) return TIDAK_DITEMUKAN
    const status = statusPesanan(pesanan, pesanan.penugasan)
    if (status !== 'Menunggu pembagian') {
      return { ok: false, status: 409, pesan: 'Pesanan ini sudah dibagi', errors: {} }
    }
    const kandidat = await kandidatPembagian(tx, pesanan.jenis_produk)
    const errors = cekPembagian({ jumlah: pesanan.jumlah, status }, kandidat, daftarJumlah)
    if (Object.keys(errors).length > 0) {
      return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
    }
    const baris = kandidat
      .filter((bengkel) => Number(daftarJumlah[bengkel.id] ?? 0) > 0)
      .map((bengkel) => ({ pesanan_id: id, bengkel_id: bengkel.id, jumlah: Number(daftarJumlah[bengkel.id]), status: 'Belum mulai' }))
    for (const isi of baris) await tx.penugasan.create({ data: isi })
    return { ok: true, data: { id } }
  })
}
