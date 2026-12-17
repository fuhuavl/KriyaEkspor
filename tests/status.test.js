// Uji aturan status (Bagian 16.1): statusPesanan, bisaDiubahEksportir, cekAksi (aksi perajin),
// hasilChecklist dan cekInspeksi.
// Terhubung dengan:
//  - Menguji: aturan/status.js
import { describe, it, expect } from 'vitest'
import { bisaDiubahEksportir, cekAksi, cekBarangDiterima, cekDaftarBahan, cekInspeksi, cekPutusanHarga, hasilChecklist, statusPesanan, statusSetelahAccHarga } from '@/aturan/status.js'

const FOTO = 'data:image/jpeg;base64,AAAA'
const pesanan = { id: 1, tanggal_kirim: null, tanggal_diterima: null }

describe('statusPesanan', () => {
  it('tanggal kirim terisi menjadi Dikirim', () => {
    expect(statusPesanan({ ...pesanan, tanggal_kirim: '2026-12-01' }, [{ pesanan_id: 1, status: 'Lolos inspeksi' }])).toBe('Dikirim')
  })

  it('tanggal diterima terisi menjadi Selesai', () => {
    expect(statusPesanan({ ...pesanan, tanggal_kirim: '2026-12-01', tanggal_diterima: '2026-12-05' }, [{ pesanan_id: 1, status: 'Lolos inspeksi' }])).toBe('Selesai')
  })

  it('mengikuti status di bengkel', () => {
    expect(statusPesanan(pesanan, [{ pesanan_id: 1, status: 'Menunggu konfirmasi' }])).toBe('Menunggu konfirmasi')
    expect(statusPesanan(pesanan, [{ pesanan_id: 1, status: 'Menunggu bahan' }])).toBe('Menunggu bahan')
    expect(statusPesanan(pesanan, [{ pesanan_id: 1, status: 'Dalam proses' }])).toBe('Dalam produksi')
    expect(statusPesanan(pesanan, [{ pesanan_id: 1, status: 'Perlu perbaikan' }])).toBe('Dalam produksi')
    expect(statusPesanan(pesanan, [{ pesanan_id: 1, status: 'Lolos inspeksi' }])).toBe('Kirim')
    expect(statusPesanan(pesanan, [{ pesanan_id: 1, status: 'Ditolak' }])).toBe('Ditolak perajin')
    expect(statusPesanan(pesanan, [{ pesanan_id: 1, status: 'Menunggu acc harga' }])).toBe('Menunggu acc harga')
    expect(statusPesanan(pesanan, [{ pesanan_id: 1, status: 'Dibatalkan' }])).toBe('Dibatalkan')
  })

  it('eksportir hanya bisa mengubah sebelum perajin menerima', () => {
    expect(bisaDiubahEksportir(pesanan, [{ pesanan_id: 1, status: 'Menunggu konfirmasi' }])).toBe(true)
    expect(bisaDiubahEksportir(pesanan, [{ pesanan_id: 1, status: 'Dalam proses' }])).toBe(false)
    expect(bisaDiubahEksportir(pesanan, [{ pesanan_id: 1, status: 'Ditolak' }])).toBe(false)
  })
})

describe('cekAksi', () => {
  const baru = { status: 'Menunggu konfirmasi' }

  it('terima pesanan katalog tidak perlu harga', () => {
    expect(cekAksi(baru, 'terima', {}, { perluHarga: false })).toBeNull()
  })

  it('terima pesanan custom wajib mengisi harga', () => {
    expect(cekAksi(baru, 'terima', {}, { perluHarga: true }).errors.harga_per_unit).toBe('Isi harga per unit Rp1.000–Rp100.000.000')
    expect(cekAksi(baru, 'terima', { harga_per_unit: '4500000' }, { perluHarga: true })).toBeNull()
  })

  it('tolak wajib alasan dan hanya sebelum diterima', () => {
    expect(cekAksi(baru, 'tolak', { alasan: '' }).errors.alasan).toBe('Tulis alasan penolakan minimal 5 karakter')
    expect(cekAksi(baru, 'tolak', { alasan: 'Kayu jati sedang habis' })).toBeNull()
    expect(cekAksi({ status: 'Dalam proses' }, 'tolak', { alasan: 'Kayu jati sedang habis' }).kode).toBe(409)
  })

  it('minta bahan wajib jenis, jumlah dan satuan', () => {
    const masalah = cekAksi(baru, 'minta_bahan', { bahan: [{ jenis_bahan: '', jumlah: '0', satuan: '' }] })
    expect(Object.keys(masalah.errors)).toEqual(['bahan_0_jenis_bahan', 'bahan_0_jumlah', 'bahan_0_satuan'])
    expect(cekAksi(baru, 'minta_bahan', { bahan: [{ jenis_bahan: 'Jati', jumlah: '2', satuan: 'm³' }] })).toBeNull()
  })

  it('minta bahan boleh lebih dari satu jenis kayu', () => {
    const dua = [
      { jenis_bahan: 'Jati', jumlah: '2', satuan: 'm³' },
      { jenis_bahan: 'Mahoni', jumlah: '1', satuan: 'm³' }
    ]
    expect(cekAksi(baru, 'minta_bahan', { bahan: dua })).toBeNull()
    expect(cekAksi(baru, 'minta_bahan', { bahan: [dua[0], { jenis_bahan: 'Mahoni', jumlah: '', satuan: 'm³' }] }).errors.bahan_1_jumlah).toBeTruthy()
  })

  it('daftar bahan kosong atau lebih dari 10 ditolak', () => {
    expect(cekDaftarBahan([])).toBeTruthy()
    expect(cekDaftarBahan(Array(11).fill({ jenis_bahan: 'Jati', jumlah: '1', satuan: 'm³' }))).toBeTruthy()
  })

  it('bahan diterima hanya setelah admin meneruskan semua ke pemasok', () => {
    const menunggu = { status: 'Menunggu bahan' }
    const menunggu_admin = { status: 'Menunggu admin' }
    const diteruskan = { status: 'Diteruskan ke pemasok' }
    expect(cekAksi(menunggu, 'bahan_diterima', {}, { permintaanTerbuka: [menunggu_admin] }).kode).toBe(409)
    expect(cekAksi(menunggu, 'bahan_diterima', {}, { permintaanTerbuka: [diteruskan, menunggu_admin] }).kode).toBe(409)
    expect(cekAksi(menunggu, 'bahan_diterima', {}, { permintaanTerbuka: [diteruskan, diteruskan] })).toBeNull()
  })

  it('selesai produksi wajib foto hasil', () => {
    expect(cekAksi({ status: 'Dalam proses' }, 'selesai', {}).errors.foto_hasil).toBe('Foto hasil wajib diunggah')
    expect(cekAksi({ status: 'Perlu perbaikan' }, 'selesai', { foto_hasil: FOTO })).toBeNull()
    expect(cekAksi({ status: 'Menunggu bahan' }, 'selesai', { foto_hasil: FOTO }).kode).toBe(409)
  })

  it('tandai dikirim hanya setelah lolos inspeksi dan sekali saja', () => {
    expect(cekAksi({ status: 'Selesai produksi' }, 'kirim', {}).kode).toBe(409)
    expect(cekAksi({ status: 'Lolos inspeksi' }, 'kirim', {}, { sudahDikirim: true }).kode).toBe(409)
    expect(cekAksi({ status: 'Lolos inspeksi' }, 'kirim', { keterangan_kirim: 'KRY-0003' }, { sudahDikirim: false })).toBeNull()
  })

  it('aksi tidak dikenal ditolak', () => {
    expect(cekAksi(baru, 'hapus', {}).kode).toBe(400)
  })
})

const SEMUA_SESUAI = { cek_ukuran: true, cek_kadar_air: true, cek_konstruksi: true, cek_finishing: true, cek_permukaan: true }

describe('persetujuan harga eksportir', () => {
  it('hanya saat penugasan Menunggu acc harga', () => {
    expect(cekPutusanHarga({ status: 'Menunggu acc harga' })).toBeNull()
    expect(cekPutusanHarga({ status: 'Dalam proses' }).kode).toBe(409)
    expect(cekPutusanHarga({ status: 'Dibatalkan' }).kode).toBe(409)
  })

  it('setelah acc: Dalam proses, atau Menunggu bahan jika permintaan bahan masih terbuka', () => {
    expect(statusSetelahAccHarga([])).toBe('Dalam proses')
    expect(statusSetelahAccHarga([{ status: 'Menunggu admin' }])).toBe('Menunggu bahan')
  })

  it('perajin belum bisa menandai selesai sebelum harga di-acc', () => {
    expect(cekAksi({ status: 'Menunggu acc harga' }, 'selesai', { foto_hasil: FOTO }).kode).toBe(409)
  })
})

describe('cekBarangDiterima', () => {
  const lolos = [{ pesanan_id: 1, status: 'Lolos inspeksi' }]

  it('hanya bisa setelah pesanan dikirim', () => {
    expect(cekBarangDiterima(pesanan, lolos).kode).toBe(409)
    expect(cekBarangDiterima({ ...pesanan, tanggal_kirim: '2026-12-01' }, lolos)).toBeNull()
  })

  it('tidak bisa dua kali', () => {
    expect(cekBarangDiterima({ ...pesanan, tanggal_kirim: '2026-12-01', tanggal_diterima: '2026-12-05' }, lolos).kode).toBe(409)
  })
})

describe('hasilChecklist', () => {
  it('Lolos hanya jika lima butir true', () => {
    expect(hasilChecklist(SEMUA_SESUAI)).toBe('Lolos')
    expect(hasilChecklist({ ...SEMUA_SESUAI, cek_finishing: false })).toBe('Tidak lolos')
    expect(hasilChecklist({ ...SEMUA_SESUAI, cek_permukaan: null })).toBe('Tidak lolos')
  })
})

describe('cekInspeksi', () => {
  it('pesanan yang bukan Selesai produksi ditolak', () => {
    const masalah = cekInspeksi({ status: 'Lolos inspeksi' }, SEMUA_SESUAI)
    expect(masalah.kode).toBe(409)
    expect(masalah.pesan).toBe('Pesanan ini tidak sedang menunggu inspeksi')
  })

  it('butir Tidak sesuai tanpa catatan ditolak', () => {
    const masalah = cekInspeksi({ status: 'Selesai produksi' }, { ...SEMUA_SESUAI, cek_finishing: false })
    expect(masalah.errors.catatan).toBe('Catatan wajib diisi jika ada butir tidak sesuai')
  })

  it('Selesai produksi dengan checklist lengkap diterima', () => {
    expect(cekInspeksi({ status: 'Selesai produksi' }, SEMUA_SESUAI)).toBeNull()
  })
})
