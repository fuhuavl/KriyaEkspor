// Layanan pesanan: daftar, detail, buat dan ubah (FR-19, FR-20, FR-21, FR-24). Hanya di server.
// Eksportir memesan langsung ke satu bengkel: dari desain katalog (harga dari desain) atau pesanan
// custom ke bengkel dari Direktori (harga diisi perajin saat menerima). Satu pesanan = satu penugasan.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/pesanan/[id]/diterima/route.js,
//      app/api/pesanan/[id]/harga/route.js, app/api/pesanan/[id]/route.js, app/api/pesanan/route.js
//  - Memakai: lib/prisma.js, lib/tanggal.js, aturan/validasi.js, aturan/status.js, aturan/nilai.js
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { bilanganBulat, rapikan, validasiPesanan } from '@/aturan/validasi.js'
import { bisaDiubahEksportir, cekBarangDiterima, cekPutusanHarga, statusPesanan, statusSetelahAccHarga } from '@/aturan/status.js'
import { STATUS_PESANAN } from '@/aturan/nilai.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }

const SERTAKAN = {
  eksportir: { select: { nama: true } },
  desain: { select: { id: true, nama: true, foto: true, bengkel_id: true } },
  penugasan: {
    orderBy: { id: 'asc' },
    include: {
      bengkel: { select: { id: true, nama: true, lokasi: true } },
      inspeksi: { select: { inspeksi_ke: true, hasil: true, catatan: true }, orderBy: { inspeksi_ke: 'asc' } },
      permintaan_bahan: { orderBy: { id: 'asc' }, include: { pemasok: { select: { nama: true } } } }
    }
  }
}

// Membungkus errors validasi menjadi jawaban gagal (status 400) dengan pesan error pertama.
function gagalValidasi(errors) {
  return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
}

// Ringkasan untuk tabel daftar pesanan.
function ringkasan(pesanan) {
  const penugasan = pesanan.penugasan[0]
  return {
    id: pesanan.id,
    nama_produk: pesanan.nama_produk,
    jenis_produk: pesanan.jenis_produk,
    jumlah: pesanan.jumlah,
    harga_per_unit: pesanan.harga_per_unit,
    tenggat: pesanan.tenggat,
    tanggal_pesan: pesanan.tanggal_pesan,
    tanggal_kirim: pesanan.tanggal_kirim,
    tanggal_diterima: pesanan.tanggal_diterima,
    eksportir: pesanan.eksportir.nama,
    bengkel: penugasan ? penugasan.bengkel.nama : '-',
    status: statusPesanan(pesanan, pesanan.penugasan)
  }
}

// Progres pesanan di bengkel: status, alasan tolak, foto hasil, inspeksi terakhir, permintaan bahan.
function progres(penugasan) {
  if (!penugasan) return null
  const terakhir = penugasan.inspeksi[penugasan.inspeksi.length - 1]
  return {
    id: penugasan.id,
    bengkel_id: penugasan.bengkel.id,
    nama_bengkel: penugasan.bengkel.nama,
    lokasi: penugasan.bengkel.lokasi,
    status: penugasan.status,
    alasan_tolak: penugasan.status === 'Ditolak' ? penugasan.catatan : '',
    foto_hasil: penugasan.foto_hasil,
    inspeksi_terakhir: terakhir ? { ke: terakhir.inspeksi_ke, hasil: terakhir.hasil, catatan: terakhir.catatan } : null,
    permintaan: penugasan.permintaan_bahan.map((isi) => ({
      id: isi.id,
      jenis_bahan: isi.jenis_bahan,
      jumlah: isi.jumlah,
      satuan: isi.satuan,
      status: isi.status,
      pemasok: isi.pemasok ? isi.pemasok.nama : null
    }))
  }
}

// Bentuk detail pesanan.
function detail(pesanan) {
  return {
    ...ringkasan(pesanan),
    spesifikasi: pesanan.spesifikasi,
    foto_referensi: pesanan.foto_referensi,
    keterangan_kirim: pesanan.keterangan_kirim,
    desain: pesanan.desain,
    bisa_diubah: bisaDiubahEksportir(pesanan, pesanan.penugasan),
    progres: progres(pesanan.penugasan[0])
  }
}

// Isian pesanan yang sudah dirapikan.
function rapikanIsian(data) {
  return {
    nama_produk: rapikan(data?.nama_produk) ?? '',
    spesifikasi: rapikan(data?.spesifikasi) ?? '',
    jumlah: rapikan(data?.jumlah) ?? '',
    tenggat: rapikan(data?.tenggat) ?? '',
    foto_referensi: data?.foto_referensi || null
  }
}

// Admin melihat semua pesanan, eksportir hanya miliknya. status kosong = Semua.
export async function daftarPesanan(pengguna, status) {
  const semua = await prisma.pesanan.findMany({
    where: pengguna.role === 'eksportir' ? { eksportir_id: pengguna.id } : {},
    include: SERTAKAN,
    orderBy: { id: 'desc' }
  })
  const data = semua.map(ringkasan)
  if (STATUS_PESANAN.includes(status)) return { ok: true, data: data.filter((pesanan) => pesanan.status === status) }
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

// Detail satu pesanan yang boleh dilihat pengguna (eksportir hanya miliknya sendiri).
export async function detailPesanan(pengguna, id) {
  const pesanan = await ambilPesanan(pengguna, id)
  if (!pesanan) return TIDAK_DITEMUKAN
  return { ok: true, data: detail(pesanan) }
}

// Mengambil angka id dari isian; kosong atau bukan bilangan bulat menghasilkan null.
function angkaId(nilai) {
  const teks = rapikan(nilai)
  return bilanganBulat(teks, 1, Number.MAX_SAFE_INTEGER) ? Number(teks) : null
}

// Pesanan baru langsung ke satu bengkel. data.desain_id (dari Katalog) atau data.bengkel_id (custom dari Direktori).
// Bengkel yang sedang tutup order tidak bisa dipesan.
export async function buatPesanan(pengguna, data) {
  const isian = rapikanIsian(data)
  let bengkel = null
  let desain = null
  const desainId = angkaId(data?.desain_id)
  if (desainId) {
    desain = await prisma.desain.findUnique({ where: { id: desainId }, include: { bengkel: true } })
    if (!desain) return gagalValidasi({ desain_id: 'Desain tidak ditemukan' })
    bengkel = desain.bengkel
  } else {
    const bengkelId = angkaId(data?.bengkel_id)
    bengkel = bengkelId ? await prisma.bengkel.findUnique({ where: { id: bengkelId } }) : null
    if (!bengkel) return gagalValidasi({ bengkel_id: 'Pilih bengkel tujuan' })
  }
  if (!bengkel.buka_order) {
    return { ok: false, status: 409, pesan: 'Bengkel ini sedang tutup order', errors: {} }
  }
  const jenisProduk = desain ? desain.jenis_produk : bengkel.jenis_produk
  const errors = validasiPesanan({ ...isian, jenis_produk: jenisProduk }, hariIni())
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)
  const baru = await prisma.$transaction(async (tx) => {
    const pesanan = await tx.pesanan.create({
      data: {
        ...isian,
        jumlah: Number(isian.jumlah),
        jenis_produk: jenisProduk,
        harga_per_unit: desain ? desain.harga_per_unit : 0,
        desain_id: desain ? desain.id : null,
        eksportir_id: pengguna.id,
        tanggal_pesan: hariIni()
      }
    })
    await tx.penugasan.create({
      data: { pesanan_id: pesanan.id, bengkel_id: bengkel.id, jumlah: pesanan.jumlah, status: 'Menunggu konfirmasi' }
    })
    return pesanan
  })
  return { ok: true, data: { id: baru.id } }
}

// Ubah hanya selama perajin belum menerima pesanan (status Menunggu konfirmasi).
export async function ubahPesanan(pengguna, id, data) {
  const pesanan = await ambilPesanan(pengguna, id)
  if (!pesanan) return TIDAK_DITEMUKAN
  if (!bisaDiubahEksportir(pesanan, pesanan.penugasan)) {
    return { ok: false, status: 409, pesan: 'Pesanan sudah diterima perajin dan tidak bisa diubah', errors: {} }
  }
  const isian = rapikanIsian(data)
  // Foto referensi yang tidak diganti (misalnya foto contoh data awal) tidak perlu divalidasi ulang.
  const fotoSama = isian.foto_referensi === pesanan.foto_referensi
  const errors = validasiPesanan({ ...isian, jenis_produk: pesanan.jenis_produk, foto_referensi: fotoSama ? null : isian.foto_referensi }, hariIni())
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)
  const jumlah = Number(isian.jumlah)
  await prisma.$transaction([
    prisma.pesanan.update({ where: { id }, data: { ...isian, jumlah } }),
    prisma.penugasan.updateMany({ where: { pesanan_id: id }, data: { jumlah } })
  ])
  return { ok: true, data: { id } }
}

// Eksportir menandai barang sudah diterima; pesanan menjadi Selesai dan pindah ke Riwayat.
export async function barangDiterima(pengguna, id) {
  const pesanan = await ambilPesanan(pengguna, id)
  if (!pesanan) return TIDAK_DITEMUKAN
  const masalah = cekBarangDiterima(pesanan, pesanan.penugasan)
  if (masalah) return { ok: false, status: masalah.kode, pesan: masalah.pesan, errors: {} }
  await prisma.pesanan.update({ where: { id }, data: { tanggal_diterima: hariIni() } })
  return { ok: true, data: { id } }
}

// Eksportir menyetujui (setuju true) atau menolak harga dari perajin. Setuju: perajin bisa bekerja;
// tolak: pesanan Dibatalkan dan masuk Riwayat.
export async function putusanHarga(pengguna, id, setuju) {
  const pesanan = await ambilPesanan(pengguna, id)
  if (!pesanan) return TIDAK_DITEMUKAN
  const penugasan = pesanan.penugasan[0]
  const masalah = cekPutusanHarga(penugasan)
  if (masalah) return { ok: false, status: masalah.kode, pesan: masalah.pesan, errors: {} }
  const status = setuju ? statusSetelahAccHarga(penugasan.permintaan_bahan.filter((isi) => isi.status !== 'Diterima')) : 'Dibatalkan'
  await prisma.penugasan.update({ where: { id: penugasan.id }, data: { status } })
  return { ok: true, data: { id, status } }
}
