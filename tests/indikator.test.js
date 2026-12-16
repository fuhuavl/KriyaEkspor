// Uji rumus indikator dengan data awal (Bagian 16.1): kapasitas, statistik bengkel dan margin.
// Kasus hitungIndikatorMov ditambahkan di Tahap 6.
import { describe, it, expect } from 'vitest'
import { dataAwal } from '@/lib/dataAwal.js'
import { hitungSisaKapasitas, rentangKapasitas, ringkasanMargin, statistikBengkel } from '@/aturan/indikator.js'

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

describe('ringkasanMargin', () => {
  it('BKL-001 menghasilkan 15,3', () => {
    const milikBengkel = data.penugasan.filter((penugasan) => penugasan.bengkel_id === 1)
    const hasil = ringkasanMargin(milikBengkel, data.pesanan)
    expect(hasil.baris[0].margin).toBe(15.3)
    expect(hasil.rataRata).toBe(15.3)
  })

  it('penugasan tanpa harga pokok menghasilkan margin null', () => {
    const tanpaHarga = [{ ...data.penugasan[2], harga_pokok_per_unit: null }]
    expect(ringkasanMargin(tanpaHarga, data.pesanan)).toEqual({
      baris: [{ penugasan_id: 3, pendapatan: 4500000, biaya_pokok: null, margin: null }],
      rataRata: null
    })
  })

  it('harga pokok 3800000 pada pesanan Rp4.500.000 menghasilkan 15,6', () => {
    const contoh = [{ id: 9, pesanan_id: 3, jumlah: 12, harga_pokok_per_unit: 3800000 }]
    expect(ringkasanMargin(contoh, data.pesanan).baris[0].margin).toBe(15.6)
  })
})
