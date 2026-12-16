// Uji rumus indikator dengan data awal (Bagian 16.1). Tahap 2: kapasitas dan statistik bengkel.
// Kasus hitungIndikatorMov dan ringkasanMargin ditambahkan di tahap berikutnya.
import { describe, it, expect } from 'vitest'
import { dataAwal } from '@/lib/dataAwal.js'
import { hitungSisaKapasitas, rentangKapasitas, statistikBengkel } from '@/aturan/indikator.js'

const data = dataAwal('2026-12-16')
const bengkel = (id) => data.bengkel.find((isi) => isi.id === id)

describe('hitungSisaKapasitas', () => {
  it('BKL-003 menghasilkan 10', () => {
    expect(hitungSisaKapasitas(bengkel(3), data.penugasan)).toBe(10)
  })

  it('penugasan Lolos inspeksi tidak memakai kapasitas (BKL-001 tetap 60)', () => {
    expect(hitungSisaKapasitas(bengkel(1), data.penugasan)).toBe(60)
  })
})

describe('rentangKapasitas', () => {
  it('mengikuti batas 0, 20, 21, 50 dan 51', () => {
    expect(rentangKapasitas(0)).toBe('Penuh')
    expect(rentangKapasitas(20)).toBe('1–20 unit')
    expect(rentangKapasitas(21)).toBe('21–50 unit')
    expect(rentangKapasitas(50)).toBe('21–50 unit')
    expect(rentangKapasitas(51)).toBe('Lebih dari 50 unit')
  })
})

describe('statistikBengkel', () => {
  it('BKL-002 menghasilkan 0,0 dan 100,0', () => {
    expect(statistikBengkel(data, 2)).toEqual({ lolosInspeksiPertama: 0, batchValid: 100 })
  })

  it('BKL-004 belum punya inspeksi menghasilkan null', () => {
    expect(statistikBengkel(data, 4)).toEqual({ lolosInspeksiPertama: null, batchValid: 0 })
  })
})
