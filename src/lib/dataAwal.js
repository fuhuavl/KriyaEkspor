// Data awal untuk demo (Bagian 11.6). Semua tanggal dihitung dari hari ini (H).
// Hanya di server. Impor relatif dengan ekstensi karena dipakai prisma/seed.js.
import { tambahHari } from './tanggal.js'
import { hashPassword } from './sesi.js'

const PASSWORD_DEMO = 'demo123'

// Mengembalikan semua baris data awal sebagai objek biasa. Id ditulis sebagai angka.
export function dataAwal(hariIni) {
  // Pintasan: tanggal relatif terhadap hari ini (H(-3) = 3 hari lalu) agar data demo selalu terlihat baru.
  const H = (selisih) => tambahHari(hariIni, selisih)
  const password_hash = hashPassword(PASSWORD_DEMO)
  // Membuat satu baris akun demo; semua akun memakai password demo yang sama.
  const akun = (id, username, nama, role, bengkel_id) => ({ id, username, password_hash, nama, role, bengkel_id, token_sesi: null })

  const pengguna = [
    akun(1, 'admin', 'Rina Wulandari (Koordinator Konsorsium)', 'admin', null),
    akun(2, 'jatimakmur', 'Slamet Riyadi', 'perajin', 1),
    akun(3, 'ukirlestari', 'Sutini', 'perajin', 2),
    akun(4, 'rotansejahtera', 'Bagus Prasetyo', 'perajin', 3),
    akun(5, 'kriyadewata', 'I Made Sudarsa', 'perajin', 4),
    akun(6, 'nusantara', 'PT Nusantara Furnitur Ekspor', 'eksportir', null),
    akun(7, 'balicraft', 'CV Bali Craft Export', 'eksportir', null)
  ]

  const bengkel = [
    {
      id: 1, nama: 'Bengkel Jati Makmur', pemilik: 'Slamet Riyadi', lokasi: 'Jepara',
      jenis_produk: 'Furnitur kayu', no_hp: '081234567801',
      deskripsi: 'Bengkel furnitur jati untuk kursi, meja dan set teras.',
      kapasitas_per_bulan: 60, jumlah_pekerja: 12, terakhir_aktif: H(-10)
    },
    {
      id: 2, nama: 'Bengkel Ukir Lestari', pemilik: 'Sutini', lokasi: 'Jepara',
      jenis_produk: 'Furnitur kayu', no_hp: '081234567802',
      deskripsi: 'Bengkel furnitur jati dengan ukiran khas Jepara.',
      kapasitas_per_bulan: 30, jumlah_pekerja: 6, terakhir_aktif: H(-25)
    },
    {
      id: 3, nama: 'Bengkel Rotan Sejahtera', pemilik: 'Bagus Prasetyo', lokasi: 'Yogyakarta',
      jenis_produk: 'Rotan', no_hp: '081234567803',
      deskripsi: 'Bengkel anyaman rotan untuk keranjang dan kursi.',
      kapasitas_per_bulan: 40, jumlah_pekerja: 8, terakhir_aktif: H(-5)
    },
    {
      id: 4, nama: 'Bengkel Kriya Dewata', pemilik: 'I Made Sudarsa', lokasi: 'Bali',
      jenis_produk: 'Kerajinan kayu', no_hp: '081234567804',
      deskripsi: 'Bengkel kerajinan kayu ukir Bali seperti topeng dan patung hias.',
      kapasitas_per_bulan: 25, jumlah_pekerja: 5, terakhir_aktif: H(-120)
    }
  ]

  const pemasok = [
    { id: 1, nama: 'UD Jati Lestari', lokasi: 'Jepara', status_dokumen: 'Lengkap' },
    { id: 2, nama: 'CV Rotan Nusantara', lokasi: 'Cirebon', status_dokumen: 'Lengkap' },
    { id: 3, nama: 'Pak Darmo (pemasok kecil)', lokasi: 'Jepara', status_dokumen: 'Dalam proses' }
  ]

  const desain = [
    {
      id: 1, bengkel_id: 1, nama: 'Kursi Teras Jati Minimalis', jenis_produk: 'Furnitur kayu',
      deskripsi: 'Kursi teras kayu jati dengan sandaran miring dan finishing natural.',
      foto: '/contoh/desain-kursi.svg', dibuat: H(-90)
    },
    {
      id: 2, bengkel_id: 4, nama: 'Topeng Hias Ukir Bali', jenis_produk: 'Kerajinan kayu',
      deskripsi: 'Topeng hias kayu ukir tangan bermotif tradisional Bali.',
      foto: '/contoh/desain-topeng.svg', dibuat: H(-100)
    }
  ]

  const pesanan = [
    {
      id: 1, eksportir_id: 6, desain_id: 1, nama_produk: 'Kursi Teras Jati Minimalis',
      jenis_produk: 'Furnitur kayu',
      spesifikasi: 'Kayu jati kadar air maksimal 12%, ukuran 60 x 55 x 85 cm, finishing natural doff.',
      jumlah: 40, harga_per_unit: 850000, tenggat: H(-20), tanggal_pesan: H(-60),
      tanggal_kirim: H(-25), keterangan_kirim: 'Kontainer KRY-0001'
    },
    {
      id: 2, eksportir_id: 7, desain_id: null, nama_produk: 'Keranjang Rotan Anyam',
      jenis_produk: 'Rotan',
      spesifikasi: 'Rotan alami anyaman rapat, diameter 40 cm, tinggi 30 cm, dengan dua pegangan.',
      jumlah: 30, harga_per_unit: 150000, tenggat: H(25), tanggal_pesan: H(-20),
      tanggal_kirim: null, keterangan_kirim: ''
    },
    {
      id: 3, eksportir_id: 6, desain_id: null, nama_produk: 'Meja Makan Jati 6 Kursi',
      jenis_produk: 'Furnitur kayu',
      spesifikasi: 'Satu set meja makan jati 180 x 90 cm dengan 6 kursi, finishing melamin warna walnut.',
      jumlah: 20, harga_per_unit: 4500000, tenggat: H(60), tanggal_pesan: H(-2),
      tanggal_kirim: null, keterangan_kirim: ''
    }
  ]

  const batch = [
    { id: 1, bengkel_id: 1, pemasok_id: 1, jenis_bahan: 'Jati', volume: 12, satuan: 'm³', tanggal_terima: H(-58), no_dokumen: 'DOK-JPR-001', foto_dokumen: '/contoh/dokumen-asal.svg', status: 'Valid', catatan_verifikasi: '' },
    { id: 2, bengkel_id: 2, pemasok_id: 3, jenis_bahan: 'Jati', volume: 6, satuan: 'm³', tanggal_terima: H(-55), no_dokumen: 'DOK-JPR-002', foto_dokumen: '/contoh/dokumen-asal.svg', status: 'Valid', catatan_verifikasi: '' },
    { id: 3, bengkel_id: 3, pemasok_id: 2, jenis_bahan: 'Rotan', volume: 500, satuan: 'kg', tanggal_terima: H(-18), no_dokumen: 'DOK-CRB-001', foto_dokumen: '/contoh/dokumen-asal.svg', status: 'Menunggu verifikasi', catatan_verifikasi: '' },
    { id: 4, bengkel_id: 4, pemasok_id: 3, jenis_bahan: 'Mahoni', volume: 3, satuan: 'm³', tanggal_terima: H(-130), no_dokumen: '', foto_dokumen: null, status: 'Dokumen dalam proses', catatan_verifikasi: '' }
  ]

  const penugasan = [
    { id: 1, pesanan_id: 1, bengkel_id: 1, jumlah: 25, status: 'Lolos inspeksi', catatan: '', batch_id: 1, harga_pokok_per_unit: 720000 },
    { id: 2, pesanan_id: 1, bengkel_id: 2, jumlah: 15, status: 'Lolos inspeksi', catatan: '', batch_id: 2, harga_pokok_per_unit: 740000 },
    { id: 3, pesanan_id: 2, bengkel_id: 3, jumlah: 30, status: 'Selesai produksi', catatan: '', batch_id: 3, harga_pokok_per_unit: 128000 }
  ]

  const semuaSesuai = { cek_ukuran: true, cek_kadar_air: true, cek_konstruksi: true, cek_finishing: true, cek_permukaan: true }
  const inspeksi = [
    { id: 1, penugasan_id: 1, inspeksi_ke: 1, ...semuaSesuai, hasil: 'Lolos', catatan: '', foto: null, tanggal: H(-30), petugas_id: 1 },
    { id: 2, penugasan_id: 2, inspeksi_ke: 1, ...semuaSesuai, cek_finishing: false, hasil: 'Tidak lolos', catatan: 'Finishing belang di sandaran', foto: '/contoh/inspeksi-finishing.svg', tanggal: H(-32), petugas_id: 1 },
    { id: 3, penugasan_id: 2, inspeksi_ke: 2, ...semuaSesuai, hasil: 'Lolos', catatan: 'Perbaikan finishing sudah sesuai', foto: null, tanggal: H(-28), petugas_id: 1 }
  ]

  return { pengguna, bengkel, pemasok, desain, pesanan, penugasan, batch, inspeksi }
}

// Menghapus semua baris lalu memasukkan data awal dalam satu transaksi.
// Dipakai oleh prisma/seed.js dan tombol Reset Data Demo.
export async function isiDataAwal(prisma, hariIni) {
  const data = dataAwal(hariIni)
  await prisma.$transaction(async (tx) => {
    await tx.inspeksi.deleteMany()
    await tx.penugasan.deleteMany()
    await tx.batch.deleteMany()
    await tx.pesanan.deleteMany()
    await tx.desain.deleteMany()
    await tx.pengguna.deleteMany()
    await tx.pemasok.deleteMany()
    await tx.bengkel.deleteMany()
    // Nomor id otomatis dimulai lagi dari data awal (id baru berikutnya PSN-004, dst.).
    await tx.$executeRawUnsafe('DELETE FROM sqlite_sequence')

    await tx.bengkel.createMany({ data: data.bengkel })
    await tx.pemasok.createMany({ data: data.pemasok })
    await tx.pengguna.createMany({ data: data.pengguna })
    await tx.desain.createMany({ data: data.desain })
    await tx.pesanan.createMany({ data: data.pesanan })
    await tx.batch.createMany({ data: data.batch })
    await tx.penugasan.createMany({ data: data.penugasan })
    await tx.inspeksi.createMany({ data: data.inspeksi })
  })
}
