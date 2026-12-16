// Uji aturan status (Bagian 16.1). Tahap 2: statusPesanan.
// Kasus cekPembagian, cekStatusProduksi, statusAwalBatch, hasilChecklist, cekInspeksi
// dan cekPengiriman ditambahkan di tahap berikutnya.
import { describe, it, expect } from 'vitest'
import { statusPesanan } from '@/aturan/status.js'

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
