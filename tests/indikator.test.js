// Uji rumus indikator dengan data awal (Bagian 16.1): lolos inspeksi per bengkel dan empat indikator MOV.
// Terhubung dengan:
//  - Menguji: lib/dataAwal.js, aturan/indikator.js
import { describe, it, expect } from 'vitest'
import { dataAwal } from '@/lib/dataAwal.js'
import { hitungIndikatorMov, lolosPertamaBengkel, penugasanAktif } from '@/aturan/indikator.js'

const data = dataAwal('2026-12-16')

describe('penugasanAktif', () => {
  it('Lolos inspeksi dan Ditolak tidak aktif', () => {
    expect(penugasanAktif({ status: 'Dalam proses' })).toBe(true)
    expect(penugasanAktif({ status: 'Lolos inspeksi' })).toBe(false)
    expect(penugasanAktif({ status: 'Ditolak' })).toBe(false)
  })
})

describe('lolosPertamaBengkel', () => {
  it('BKL-001 gagal di inspeksi pertama (0,0), BKL-004 lolos (100,0), BKL-002 belum ada data', () => {
    expect(lolosPertamaBengkel(data, 1)).toBe(0)
    expect(lolosPertamaBengkel(data, 4)).toBe(100)
    expect(lolosPertamaBengkel(data, 2)).toBeNull()
  })
})

describe('hitungIndikatorMov', () => {
  it('data awal menghasilkan pembeli baru 100,0 / waktu 33,5 hari / lolos pertama 50,0 / aktif 75,0', () => {
    const hasil = hitungIndikatorMov(data, '2026-12-16')
    expect(hasil.map((indikator) => indikator.kode)).toEqual(['pembeli_baru', 'waktu_pemenuhan', 'lolos_inspeksi_pertama', 'perajin_aktif'])
    expect(hasil.map((indikator) => indikator.nilai)).toEqual([100, 33.5, 50, 75])
    expect(hasil.map((indikator) => indikator.tercapai)).toEqual([true, true, false, true])
  })

  it('pesanan yang ditolak tidak dihitung sebagai pembeli baru', () => {
    const ubahan = { ...data, penugasan: data.penugasan.map((isi) => (isi.bengkel_id === 2 ? { ...isi, status: 'Ditolak' } : isi)) }
    expect(hitungIndikatorMov(ubahan, '2026-12-16')[0].nilai).toBe(75)
  })

  it('pembagi 0 menghasilkan null', () => {
    const hasil = hitungIndikatorMov({ bengkel: [], pesanan: [], penugasan: [], inspeksi: [] }, '2026-12-16')
    expect(hasil.map((indikator) => indikator.nilai)).toEqual([null, null, null, null])
    expect(hasil.every((indikator) => indikator.tercapai === false)).toBe(true)
  })
})
