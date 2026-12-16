// Uji rumus indikator dengan data awal (Bagian 16.1): kapasitas, statistik bengkel, margin
// dan indikator MOV.
import { describe, it, expect } from 'vitest'
import { dataAwal } from '@/lib/dataAwal.js'
import {
  hitungIndikatorMov,
  hitungSisaKapasitas,
  rentangKapasitas,
  ringkasanMargin,
  statistikBengkel
} from '@/aturan/indikator.js'

const data = dataAwal('2026-12-16')
// Pintasan untuk mengambil data bengkel dari data awal berdasarkan id.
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

describe('hitungIndikatorMov', () => {
  it('data awal menghasilkan 50,0 / 35,0 / 75,0 / 50,0 / 75,0 / 14,3', () => {
    const hasil = hitungIndikatorMov(data, '2026-12-16')
    expect(hasil.map((indikator) => indikator.nilai)).toEqual([50, 35, 75, 50, 75, 14.3])
  })

  it('label tercapai mengikuti target', () => {
    const hasil = hitungIndikatorMov(data, '2026-12-16')
    expect(hasil.map((indikator) => indikator.tercapai)).toEqual([false, true, true, false, true, false])
  })

  it('pembagi 0 menghasilkan null', () => {
    const kosong = { bengkel: [], pesanan: [], penugasan: [], batch: [], inspeksi: [] }
    const hasil = hitungIndikatorMov(kosong, '2026-12-16')
    expect(hasil.map((indikator) => indikator.nilai)).toEqual([null, null, null, null, null, null])
    expect(hasil.every((indikator) => indikator.tercapai === false)).toBe(true)
  })

  it('setelah PNG-003 lolos inspeksi ke-1 dan BCH-003 valid: 66,7% dan 75,0% (TS-29)', () => {
    const ubahan = {
      ...data,
      inspeksi: [...data.inspeksi, { id: 4, penugasan_id: 3, inspeksi_ke: 1, hasil: 'Lolos' }],
      batch: data.batch.map((batch) => (batch.id === 3 ? { ...batch, status: 'Valid' } : batch))
    }
    const hasil = hitungIndikatorMov(ubahan, '2026-12-16')
    expect(hasil[0].nilai).toBe(66.7)
    expect(hasil[3].nilai).toBe(75)
  })
})
