// Layanan pesanan masuk untuk perajin (FR-10 sampai FR-13): daftar, detail dan aksi
// (terima, tolak, minta bahan, bahan diterima, selesai produksi, sudah dikirim). Hanya di server.
// Pesanan bengkel lain dianggap tidak ada.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/penugasan/[id]/aksi/route.js,
//      app/api/penugasan/[id]/route.js, app/api/penugasan/route.js
//  - Memakai: lib/prisma.js, lib/tanggal.js, aturan/validasi.js, aturan/status.js
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { rapikan } from '@/aturan/validasi.js'
import { AKSI_PERAJIN, cekAksi } from '@/aturan/status.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }

const SERTAKAN = {
  pesanan: {
    select: {
      id: true,
      nama_produk: true,
      jenis_produk: true,
      spesifikasi: true,
      jumlah: true,
      tenggat: true,
      harga_per_unit: true,
      foto_referensi: true,
      tanggal_kirim: true,
      tanggal_diterima: true,
      keterangan_kirim: true,
      eksportir: { select: { nama: true } },
      desain: { select: { id: true, nama: true, foto: true } }
    }
  },
  bengkel: { select: { nama: true } },
  inspeksi: { orderBy: { inspeksi_ke: 'asc' } },
  permintaan_bahan: { orderBy: { id: 'desc' }, include: { pemasok: { select: { nama: true } } } }
}

// Pesanan masuk milik bengkel perajin yang sedang masuk.
async function ambilPenugasan(pengguna, id) {
  if (!Number.isInteger(id) || id < 1 || !pengguna.bengkel_id) return null
  const penugasan = await prisma.penugasan.findUnique({ where: { id }, include: SERTAKAN })
  if (!penugasan || penugasan.bengkel_id !== pengguna.bengkel_id) return null
  return penugasan
}

// Data detail untuk bengkel pemilik.
function dataPenugasan(penugasan) {
  return {
    id: penugasan.id,
    pesanan_id: penugasan.pesanan_id,
    nama_bengkel: penugasan.bengkel.nama,
    jumlah: penugasan.jumlah,
    status: penugasan.status,
    catatan: penugasan.catatan,
    foto_hasil: penugasan.foto_hasil,
    pesanan: penugasan.pesanan,
    perlu_harga: penugasan.pesanan.harga_per_unit === 0,
    permintaan: penugasan.permintaan_bahan.map((isi) => ({ ...isi, pemasok: isi.pemasok ? isi.pemasok.nama : null })),
    inspeksi: penugasan.inspeksi.map((inspeksi) => {
      const { petugas_id, ...isi } = inspeksi
      return isi
    })
  }
}

// Daftar pesanan masuk bengkel sendiri, tenggat paling dekat lebih dulu.
export async function daftarPenugasan(pengguna) {
  if (!pengguna.bengkel_id) return { ok: true, data: [] }
  const semua = await prisma.penugasan.findMany({
    where: { bengkel_id: pengguna.bengkel_id },
    include: { pesanan: { select: { nama_produk: true, tenggat: true, tanggal_kirim: true, tanggal_diterima: true, eksportir: { select: { nama: true } } } } }
  })
  const data = semua
    .map((penugasan) => ({
      id: penugasan.id,
      pesanan_id: penugasan.pesanan_id,
      nama_produk: penugasan.pesanan.nama_produk,
      eksportir: penugasan.pesanan.eksportir.nama,
      tenggat: penugasan.pesanan.tenggat,
      tanggal_kirim: penugasan.pesanan.tanggal_kirim,
      tanggal_diterima: penugasan.pesanan.tanggal_diterima,
      jumlah: penugasan.jumlah,
      status: penugasan.status
    }))
    .sort((a, b) => a.tenggat.localeCompare(b.tenggat) || a.id - b.id)
  return { ok: true, data }
}

// Detail satu pesanan masuk milik bengkel perajin yang login.
export async function detailPenugasan(pengguna, id) {
  const penugasan = await ambilPenugasan(pengguna, id)
  if (!penugasan) return TIDAK_DITEMUKAN
  return { ok: true, data: dataPenugasan(penugasan) }
}

// Menjalankan satu aksi perajin dalam satu transaksi, lalu menandai bengkel aktif hari ini.
// Juga dipakai saat draf offline dikirim.
export async function aksiPenugasan(pengguna, id, data) {
  const penugasan = await ambilPenugasan(pengguna, id)
  if (!penugasan) return TIDAK_DITEMUKAN
  const aksi = rapikan(data?.aksi)
  const info = {
    perluHarga: penugasan.pesanan.harga_per_unit === 0,
    permintaanTerbuka: penugasan.permintaan_bahan.filter((isi) => isi.status !== 'Diterima'),
    sudahDikirim: Boolean(penugasan.pesanan.tanggal_kirim)
  }
  const masalah = cekAksi(penugasan, aksi, data || {}, info)
  if (masalah) return { ok: false, status: masalah.kode, pesan: masalah.pesan, errors: masalah.errors }

  const langkah = []
  const ubahPenugasan = { status: AKSI_PERAJIN[aksi].ke }
  if (info.perluHarga && penugasan.status === 'Menunggu konfirmasi' && ['terima', 'minta_bahan'].includes(aksi)) {
    // Pesanan custom: tunggu eksportir menyetujui harga sebelum perajin bekerja.
    ubahPenugasan.status = 'Menunggu acc harga'
    langkah.push(prisma.pesanan.update({ where: { id: penugasan.pesanan_id }, data: { harga_per_unit: Number(rapikan(data.harga_per_unit)) } }))
  }
  if (aksi === 'tolak') ubahPenugasan.catatan = rapikan(data.alasan)
  if (aksi === 'minta_bahan') {
    // Satu baris permintaan per jenis bahan, agar admin bisa meneruskan tiap jenis ke pemasok yang sesuai.
    for (const isi of data.bahan) {
      langkah.push(
        prisma.permintaanBahan.create({
          data: {
            penugasan_id: penugasan.id,
            jenis_bahan: rapikan(isi.jenis_bahan),
            jumlah: Number(rapikan(isi.jumlah)),
            satuan: rapikan(isi.satuan),
            detail: rapikan(isi.detail) ?? '',
            status: 'Menunggu admin',
            dibuat: hariIni()
          }
        })
      )
    }
  }
  if (aksi === 'bahan_diterima') {
    langkah.push(
      prisma.permintaanBahan.updateMany({
        where: { id: { in: info.permintaanTerbuka.map((isi) => isi.id) } },
        data: { status: 'Diterima' }
      })
    )
  }
  if (aksi === 'selesai') {
    ubahPenugasan.foto_hasil = data.foto_hasil
    ubahPenugasan.catatan = rapikan(data.catatan) ?? ''
  }
  if (aksi === 'kirim') {
    langkah.push(
      prisma.pesanan.update({
        where: { id: penugasan.pesanan_id },
        data: { tanggal_kirim: hariIni(), keterangan_kirim: rapikan(data.keterangan_kirim) ?? '' }
      })
    )
  }
  langkah.push(prisma.penugasan.update({ where: { id: penugasan.id }, data: ubahPenugasan }))
  langkah.push(prisma.bengkel.update({ where: { id: penugasan.bengkel_id }, data: { terakhir_aktif: hariIni() } }))
  await prisma.$transaction(langkah)
  return { ok: true, data: { id: penugasan.id, status: ubahPenugasan.status } }
}
