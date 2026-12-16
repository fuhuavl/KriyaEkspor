// Layanan bengkel: profil, kapasitas (FR-08, FR-09) dan direktori (FR-22). Hanya di server.
// Mengembalikan { ok: true, data } atau { ok: false, status, pesan, errors }.
import { prisma } from '@/lib/prisma.js'
import { hariIni } from '@/lib/tanggal.js'
import { rapikan, validasiKapasitas, validasiProfil } from '@/aturan/validasi.js'
import {
  hitungSisaKapasitas,
  hitungUnitTerpakai,
  rentangKapasitas,
  statistikBengkel
} from '@/aturan/indikator.js'

const TIDAK_DITEMUKAN = { ok: false, status: 404, pesan: 'Data tidak ditemukan', errors: {} }

// Membungkus errors validasi menjadi jawaban gagal (status 400) dengan pesan error pertama.
function gagalValidasi(errors) {
  return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
}

// Bengkel milik perajin beserta penugasannya.
async function ambilBengkelSaya(pengguna) {
  if (!pengguna.bengkel_id) return null
  return prisma.bengkel.findUnique({
    where: { id: pengguna.bengkel_id },
    include: { penugasan: true }
  })
}

// Data profil yang dikirim ke perajin pemilik bengkel (angka kapasitas pasti boleh tampil).
function dataProfil(bengkel) {
  const { penugasan, ...profil } = bengkel
  const unitTerpakai = hitungUnitTerpakai(bengkel, penugasan)
  return {
    ...profil,
    unit_terpakai: unitTerpakai,
    sisa_kapasitas: hitungSisaKapasitas(bengkel, penugasan),
    ada_penugasan_aktif: unitTerpakai > 0
  }
}

// Mengambil profil dan kapasitas bengkel milik perajin yang sedang login.
export async function profilBengkelSaya(pengguna) {
  const bengkel = await ambilBengkelSaya(pengguna)
  if (!bengkel) return TIDAK_DITEMUKAN
  return { ok: true, data: dataProfil(bengkel) }
}

// Menyimpan perubahan profil bengkel (nama, lokasi, jenis produk, dsb.) setelah divalidasi.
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
    adaPenugasanAktif: hitungUnitTerpakai(bengkel, bengkel.penugasan) > 0,
    jenisProdukLama: bengkel.jenis_produk
  })
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)

  const diperbarui = await prisma.bengkel.update({
    where: { id: bengkel.id },
    data: { ...isian, terakhir_aktif: hariIni() },
    include: { penugasan: true }
  })
  return { ok: true, data: dataProfil(diperbarui) }
}

// Menyimpan kapasitas per bulan dan jumlah pekerja; kapasitas tidak boleh di bawah unit yang sedang dikerjakan.
export async function simpanKapasitas(pengguna, data) {
  const bengkel = await ambilBengkelSaya(pengguna)
  if (!bengkel) return TIDAK_DITEMUKAN
  const errors = validasiKapasitas(data || {}, hitungUnitTerpakai(bengkel, bengkel.penugasan))
  if (Object.keys(errors).length > 0) return gagalValidasi(errors)

  const diperbarui = await prisma.bengkel.update({
    where: { id: bengkel.id },
    data: {
      kapasitas_per_bulan: Number(rapikan(data.kapasitas_per_bulan)),
      jumlah_pekerja: Number(rapikan(data.jumlah_pekerja)),
      terakhir_aktif: hariIni()
    },
    include: { penugasan: true }
  })
  return { ok: true, data: dataProfil(diperbarui) }
}

// Direktori bengkel untuk eksportir: tanpa angka kapasitas pasti dan harga pokok (Bagian 8.12).
export async function daftarDirektori() {
  const [semuaBengkel, penugasan, inspeksi, batch] = await Promise.all([
    prisma.bengkel.findMany({ orderBy: { id: 'asc' } }),
    prisma.penugasan.findMany({ select: { id: true, bengkel_id: true, jumlah: true, status: true } }),
    prisma.inspeksi.findMany({ select: { penugasan_id: true, inspeksi_ke: true, hasil: true } }),
    prisma.batch.findMany({ select: { bengkel_id: true, status: true } })
  ])
  const data = semuaBengkel.map((bengkel) => {
    const statistik = statistikBengkel({ penugasan, inspeksi, batch }, bengkel.id)
    return {
      id: bengkel.id,
      nama: bengkel.nama,
      lokasi: bengkel.lokasi,
      jenis_produk: bengkel.jenis_produk,
      deskripsi: bengkel.deskripsi,
      rentang_kapasitas: rentangKapasitas(hitungSisaKapasitas(bengkel, penugasan)),
      lolos_inspeksi_pertama: statistik.lolosInspeksiPertama,
      batch_valid: statistik.batchValid
    }
  })
  return { ok: true, data }
}
