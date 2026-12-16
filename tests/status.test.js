// Uji aturan status (Bagian 16.1): statusPesanan, cekPembagian, cekStatusProduksi,
// statusAwalBatch, hasilChecklist, cekInspeksi dan cekPengiriman.
import { describe, it, expect } from 'vitest'
import {
  cekInspeksi,
  cekPembagian,
  cekPengiriman,
  cekStatusProduksi,
  hasilChecklist,
  statusAwalBatch,
  statusPesanan
} from '@/aturan/status.js'

const pesanan = { id: 1, tanggal_kirim: null }

describe('statusPesanan', () => {
  it('tanggal kirim terisi menjadi Dikirim', () => {
    const daftar = [{ pesanan_id: 1, status: 'Lolos inspeksi' }]
    expect(statusPesanan({ ...pesanan, tanggal_kirim: '2026-11-21' }, daftar)).toBe('Dikirim')
  })

  it('belum ada penugasan menjadi Menunggu pembagian', () => {
    expect(statusPesanan(pesanan, [])).toBe('Menunggu pembagian')
  })

  it('semua penugasan Lolos inspeksi menjadi Siap dikirim', () => {
    const daftar = [
      { pesanan_id: 1, status: 'Lolos inspeksi' },
      { pesanan_id: 1, status: 'Lolos inspeksi' }
    ]
    expect(statusPesanan(pesanan, daftar)).toBe('Siap dikirim')
  })

  it('selain itu menjadi Dalam produksi', () => {
    const daftar = [
      { pesanan_id: 1, status: 'Lolos inspeksi' },
      { pesanan_id: 1, status: 'Selesai produksi' }
    ]
    expect(statusPesanan(pesanan, daftar)).toBe('Dalam produksi')
  })

  it('penugasan pesanan lain tidak dihitung', () => {
    expect(statusPesanan(pesanan, [{ pesanan_id: 2, status: 'Potong' }])).toBe('Menunggu pembagian')
  })
})

// PSN-003: 20 unit Furnitur kayu; bengkel cocok BKL-001 (sisa 60) dan BKL-002 (sisa 30).
const PESANAN_BARU = { jumlah: 20, status: 'Menunggu pembagian' }
const KANDIDAT = [
  { id: 1, sisa_kapasitas: 60 },
  { id: 2, sisa_kapasitas: 30 }
]

describe('cekPembagian', () => {
  it('total tidak sama dengan jumlah pesanan ditolak', () => {
    const errors = cekPembagian(PESANAN_BARU, KANDIDAT, { 1: '10', 2: '5' })
    expect(errors.total).toBe('Total pembagian harus sama dengan jumlah pesanan (20 unit)')
  })

  it('isian melebihi sisa kapasitas bengkel ditolak', () => {
    const errors = cekPembagian({ ...PESANAN_BARU, jumlah: 70 }, KANDIDAT, { 1: '35', 2: '35' })
    expect(errors.bengkel_2).toBe('Melebihi sisa kapasitas bengkel (30 unit)')
  })

  it('pesanan yang sudah dibagi ditolak', () => {
    const errors = cekPembagian({ ...PESANAN_BARU, status: 'Dalam produksi' }, KANDIDAT, { 1: '20' })
    expect(errors.pesanan).toBe('Pesanan ini sudah dibagi')
  })

  it('total sisa kapasitas kurang dari jumlah pesanan ditolak', () => {
    const errors = cekPembagian({ ...PESANAN_BARU, jumlah: 100 }, KANDIDAT, { 1: '60', 2: '30' })
    expect(errors.kapasitas).toBe('Kapasitas bengkel tidak cukup untuk pesanan ini')
  })

  it('pembagian yang benar diterima', () => {
    expect(cekPembagian(PESANAN_BARU, KANDIDAT, { 1: '12', 2: '8' })).toEqual({})
  })
})

describe('cekStatusProduksi', () => {
  it('Selesai produksi tanpa batch ditolak', () => {
    const masalah = cekStatusProduksi({ status: 'Finishing', batch_id: null }, 'Selesai produksi')
    expect(masalah.pesan).toBe('Pilih batch bahan sebelum menandai selesai produksi')
  })

  it('perubahan setelah Lolos inspeksi ditolak', () => {
    const masalah = cekStatusProduksi({ status: 'Lolos inspeksi', batch_id: 1 }, 'Potong')
    expect(masalah).toEqual({ kode: 409, pesan: 'Penugasan sudah lolos inspeksi dan tidak bisa diubah' })
  })

  it('Perlu perbaikan tidak bisa dipilih perajin', () => {
    expect(cekStatusProduksi({ status: 'Finishing', batch_id: 1 }, 'Perlu perbaikan').kode).toBe(400)
    expect(cekStatusProduksi({ status: 'Finishing', batch_id: 1 }, 'Lolos inspeksi').kode).toBe(400)
  })

  it('dari Perlu perbaikan boleh kembali ke status produksi apa pun', () => {
    expect(cekStatusProduksi({ status: 'Perlu perbaikan', batch_id: 3 }, 'Finishing')).toBeNull()
    expect(cekStatusProduksi({ status: 'Finishing', batch_id: 3 }, 'Selesai produksi')).toBeNull()
  })
})

describe('statusAwalBatch', () => {
  it('mengikuti ada atau tidaknya foto', () => {
    expect(statusAwalBatch(true)).toBe('Menunggu verifikasi')
    expect(statusAwalBatch(false)).toBe('Dokumen dalam proses')
  })
})

const SEMUA_SESUAI = { cek_ukuran: true, cek_kadar_air: true, cek_konstruksi: true, cek_finishing: true, cek_permukaan: true }

describe('hasilChecklist', () => {
  it('Lolos hanya jika lima butir true', () => {
    expect(hasilChecklist(SEMUA_SESUAI)).toBe('Lolos')
    expect(hasilChecklist({ ...SEMUA_SESUAI, cek_finishing: false })).toBe('Tidak lolos')
    expect(hasilChecklist({ ...SEMUA_SESUAI, cek_permukaan: null })).toBe('Tidak lolos')
  })
})

describe('cekInspeksi', () => {
  it('penugasan yang bukan Selesai produksi ditolak', () => {
    const masalah = cekInspeksi({ status: 'Lolos inspeksi' }, SEMUA_SESUAI)
    expect(masalah.kode).toBe(409)
    expect(masalah.pesan).toBe('Penugasan ini tidak sedang menunggu inspeksi')
  })

  it('butir Tidak sesuai tanpa foto ditolak', () => {
    const masalah = cekInspeksi({ status: 'Selesai produksi' }, { ...SEMUA_SESUAI, cek_finishing: false, catatan: 'Belang' })
    expect(masalah.kode).toBe(400)
    expect(masalah.errors.foto).toBe('Foto wajib diunggah jika ada butir tidak sesuai')
  })

  it('penugasan Selesai produksi dengan checklist lengkap diterima', () => {
    expect(cekInspeksi({ status: 'Selesai produksi' }, SEMUA_SESUAI)).toBeNull()
  })
})

describe('cekPengiriman', () => {
  const HARI_INI = '2026-12-16'

  it('pesanan yang belum Siap dikirim ditolak', () => {
    expect(cekPengiriman('Dalam produksi', HARI_INI, '2026-11-26', HARI_INI)).toEqual({
      pesanan: 'Belum semua bengkel lolos inspeksi'
    })
  })

  it('tanggal kirim besok ditolak', () => {
    expect(cekPengiriman('Siap dikirim', '2026-12-17', '2026-11-26', HARI_INI).tanggal_kirim).toBe(
      'Tanggal kirim tidak boleh setelah hari ini'
    )
  })

  it('tanggal kirim sebelum tanggal pesan ditolak', () => {
    expect(cekPengiriman('Siap dikirim', '2026-11-25', '2026-11-26', HARI_INI).tanggal_kirim).toBe(
      'Tanggal kirim tidak boleh sebelum tanggal pesan'
    )
  })

  it('pesanan Siap dikirim dengan tanggal hari ini diterima', () => {
    expect(cekPengiriman('Siap dikirim', HARI_INI, '2026-11-26', HARI_INI)).toEqual({})
  })
})
