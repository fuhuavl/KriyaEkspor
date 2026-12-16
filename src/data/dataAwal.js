// Data awal untuk demo (Bagian 11.6). Semua tanggal dihitung dari hari ini (H).
import { tambahHari } from '../lib/tanggal.js'

export const VERSI_DB = 1

const PASSWORD_DEMO = 'demo123'

export function buatDataAwal(hariIni) {
  const H = (selisih) => tambahHari(hariIni, selisih)
  const waktu = (selisih) => `${H(selisih)}T09:00:00.000Z`

  const pengguna = [
    { id: 'USR-001', username: 'admin', password: PASSWORD_DEMO, nama: 'Rina Wulandari (Koordinator Konsorsium)', role: 'admin', bengkel_id: null },
    { id: 'USR-002', username: 'jatimakmur', password: PASSWORD_DEMO, nama: 'Slamet Riyadi', role: 'perajin', bengkel_id: 'BKL-001' },
    { id: 'USR-003', username: 'ukirlestari', password: PASSWORD_DEMO, nama: 'Sutini', role: 'perajin', bengkel_id: 'BKL-002' },
    { id: 'USR-004', username: 'rotansejahtera', password: PASSWORD_DEMO, nama: 'Bagus Prasetyo', role: 'perajin', bengkel_id: 'BKL-003' },
    { id: 'USR-005', username: 'kriyadewata', password: PASSWORD_DEMO, nama: 'I Made Sudarsa', role: 'perajin', bengkel_id: 'BKL-004' },
    { id: 'USR-006', username: 'nusantara', password: PASSWORD_DEMO, nama: 'PT Nusantara Furnitur Ekspor', role: 'eksportir', bengkel_id: null },
    { id: 'USR-007', username: 'balicraft', password: PASSWORD_DEMO, nama: 'CV Bali Craft Export', role: 'eksportir', bengkel_id: null }
  ]

  const bengkel = [
    {
      id: 'BKL-001', nama: 'Bengkel Jati Makmur', pemilik: 'Slamet Riyadi', lokasi: 'Jepara',
      jenis_produk: 'Furnitur kayu', no_hp: '081234567801',
      deskripsi: 'Bengkel furnitur jati untuk kursi, meja dan set teras.',
      kapasitas_per_bulan: 60, jumlah_pekerja: 12, terakhir_aktif: H(-10)
    },
    {
      id: 'BKL-002', nama: 'Bengkel Ukir Lestari', pemilik: 'Sutini', lokasi: 'Jepara',
      jenis_produk: 'Furnitur kayu', no_hp: '081234567802',
      deskripsi: 'Bengkel furnitur jati dengan ukiran khas Jepara.',
      kapasitas_per_bulan: 30, jumlah_pekerja: 6, terakhir_aktif: H(-25)
    },
    {
      id: 'BKL-003', nama: 'Bengkel Rotan Sejahtera', pemilik: 'Bagus Prasetyo', lokasi: 'Yogyakarta',
      jenis_produk: 'Rotan', no_hp: '081234567803',
      deskripsi: 'Bengkel anyaman rotan untuk keranjang dan kursi.',
      kapasitas_per_bulan: 40, jumlah_pekerja: 8, terakhir_aktif: H(-5)
    },
    {
      id: 'BKL-004', nama: 'Bengkel Kriya Dewata', pemilik: 'I Made Sudarsa', lokasi: 'Bali',
      jenis_produk: 'Kerajinan kayu', no_hp: '081234567804',
      deskripsi: 'Bengkel kerajinan kayu ukir Bali seperti topeng dan patung hias.',
      kapasitas_per_bulan: 25, jumlah_pekerja: 5, terakhir_aktif: H(-120)
    }
  ]

  const pemasok = [
    { id: 'PMS-001', nama: 'UD Jati Lestari', lokasi: 'Jepara', status_dokumen: 'Lengkap' },
    { id: 'PMS-002', nama: 'CV Rotan Nusantara', lokasi: 'Cirebon', status_dokumen: 'Lengkap' },
    { id: 'PMS-003', nama: 'Pak Darmo (pemasok kecil)', lokasi: 'Jepara', status_dokumen: 'Dalam proses' }
  ]

  const desain = [
    {
      id: 'DSN-001', bengkel_id: 'BKL-001', nama: 'Kursi Teras Jati Minimalis', jenis_produk: 'Furnitur kayu',
      deskripsi: 'Kursi teras kayu jati dengan sandaran miring dan finishing natural.',
      foto: '/contoh/desain-kursi.svg', dibuat: H(-90)
    },
    {
      id: 'DSN-002', bengkel_id: 'BKL-004', nama: 'Topeng Hias Ukir Bali', jenis_produk: 'Kerajinan kayu',
      deskripsi: 'Topeng hias kayu ukir tangan bermotif tradisional Bali.',
      foto: '/contoh/desain-topeng.svg', dibuat: H(-100)
    }
  ]

  const pesanan = [
    {
      id: 'PSN-001', eksportir_id: 'USR-006', desain_id: 'DSN-001', nama_produk: 'Kursi Teras Jati Minimalis',
      jenis_produk: 'Furnitur kayu',
      spesifikasi: 'Kayu jati kadar air maksimal 12%, ukuran 60 x 55 x 85 cm, finishing natural doff.',
      jumlah: 40, harga_per_unit: 850000, tenggat: H(-20), tanggal_pesan: H(-60),
      tanggal_kirim: H(-25), keterangan_kirim: 'Kontainer KRY-0001'
    },
    {
      id: 'PSN-002', eksportir_id: 'USR-007', desain_id: null, nama_produk: 'Keranjang Rotan Anyam',
      jenis_produk: 'Rotan',
      spesifikasi: 'Rotan alami anyaman rapat, diameter 40 cm, tinggi 30 cm, dengan dua pegangan.',
      jumlah: 30, harga_per_unit: 150000, tenggat: H(25), tanggal_pesan: H(-20),
      tanggal_kirim: null, keterangan_kirim: ''
    },
    {
      id: 'PSN-003', eksportir_id: 'USR-006', desain_id: null, nama_produk: 'Meja Makan Jati 6 Kursi',
      jenis_produk: 'Furnitur kayu',
      spesifikasi: 'Satu set meja makan jati 180 x 90 cm dengan 6 kursi, finishing melamin warna walnut.',
      jumlah: 20, harga_per_unit: 4500000, tenggat: H(60), tanggal_pesan: H(-2),
      tanggal_kirim: null, keterangan_kirim: ''
    }
  ]

  const penugasan = [
    { id: 'PNG-001', pesanan_id: 'PSN-001', bengkel_id: 'BKL-001', jumlah: 25, status: 'Lolos inspeksi', catatan: '', batch_id: 'BCH-001', harga_pokok_per_unit: 720000, diperbarui: waktu(-30) },
    { id: 'PNG-002', pesanan_id: 'PSN-001', bengkel_id: 'BKL-002', jumlah: 15, status: 'Lolos inspeksi', catatan: '', batch_id: 'BCH-002', harga_pokok_per_unit: 740000, diperbarui: waktu(-28) },
    { id: 'PNG-003', pesanan_id: 'PSN-002', bengkel_id: 'BKL-003', jumlah: 30, status: 'Selesai produksi', catatan: '', batch_id: 'BCH-003', harga_pokok_per_unit: 128000, diperbarui: waktu(-5) }
  ]

  const batch = [
    { id: 'BCH-001', bengkel_id: 'BKL-001', pemasok_id: 'PMS-001', jenis_bahan: 'Jati', volume: 12, satuan: 'm³', tanggal_terima: H(-58), no_dokumen: 'DOK-JPR-001', foto_dokumen: '/contoh/dokumen-asal.svg', status: 'Valid', catatan_verifikasi: '' },
    { id: 'BCH-002', bengkel_id: 'BKL-002', pemasok_id: 'PMS-003', jenis_bahan: 'Jati', volume: 6, satuan: 'm³', tanggal_terima: H(-55), no_dokumen: 'DOK-JPR-002', foto_dokumen: '/contoh/dokumen-asal.svg', status: 'Valid', catatan_verifikasi: '' },
    { id: 'BCH-003', bengkel_id: 'BKL-003', pemasok_id: 'PMS-002', jenis_bahan: 'Rotan', volume: 500, satuan: 'kg', tanggal_terima: H(-18), no_dokumen: 'DOK-CRB-001', foto_dokumen: '/contoh/dokumen-asal.svg', status: 'Menunggu verifikasi', catatan_verifikasi: '' },
    { id: 'BCH-004', bengkel_id: 'BKL-004', pemasok_id: 'PMS-003', jenis_bahan: 'Mahoni', volume: 3, satuan: 'm³', tanggal_terima: H(-130), no_dokumen: '', foto_dokumen: null, status: 'Dokumen dalam proses', catatan_verifikasi: '' }
  ]

  const semuaSesuai = { ukuran: true, kadar_air: true, konstruksi: true, finishing: true, permukaan: true }
  const inspeksi = [
    { id: 'INS-001', penugasan_id: 'PNG-001', inspeksi_ke: 1, checklist: { ...semuaSesuai }, hasil: 'Lolos', catatan: '', foto: null, tanggal: H(-30), petugas_id: 'USR-001' },
    { id: 'INS-002', penugasan_id: 'PNG-002', inspeksi_ke: 1, checklist: { ...semuaSesuai, finishing: false }, hasil: 'Tidak lolos', catatan: 'Finishing belang di sandaran', foto: '/contoh/inspeksi-finishing.svg', tanggal: H(-32), petugas_id: 'USR-001' },
    { id: 'INS-003', penugasan_id: 'PNG-002', inspeksi_ke: 2, checklist: { ...semuaSesuai }, hasil: 'Lolos', catatan: 'Perbaikan finishing sudah sesuai', foto: null, tanggal: H(-28), petugas_id: 'USR-001' }
  ]

  return {
    versi: VERSI_DB,
    penghitung: { pengguna: 7, bengkel: 4, pemasok: 3, desain: 2, pesanan: 3, penugasan: 3, batch: 4, inspeksi: 3 },
    pengguna,
    bengkel,
    pemasok,
    desain,
    pesanan,
    penugasan,
    batch,
    inspeksi
  }
}
