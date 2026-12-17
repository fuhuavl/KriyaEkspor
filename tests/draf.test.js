// @vitest-environment jsdom
// Uji draf offline di localStorage (Bagian 16.1).
// Terhubung dengan:
//  - Menguji: lib/draf.js
import { beforeEach, describe, it, expect } from 'vitest'
import { catatGagal, daftarDraf, hapusDraf, hapusSemuaDraf, KUNCI_DRAF, simpanDraf, tujuanDraf } from '@/lib/draf.js'

beforeEach(() => {
  localStorage.clear()
})

describe('simpanDraf', () => {
  it('menyimpan draf per pengguna', () => {
    const hasil = simpanDraf(2, 'aksi_pesanan', { aksi: 'terima' })
    expect(hasil.ok).toBe(true)
    expect(hasil.draf.id).toMatch(/^DRF-\d+$/)
    expect(hasil.draf.pengguna_id).toBe(2)
    expect(hasil.draf.pesan_gagal).toBeNull()
    expect(JSON.parse(localStorage.getItem(KUNCI_DRAF))).toHaveLength(1)
  })

  it('dua draf yang dibuat bersamaan mendapat id berbeda', () => {
    const pertama = simpanDraf(2, 'aksi_pesanan', {}).draf
    const kedua = simpanDraf(2, 'aksi_pesanan', {}).draf
    expect(pertama.id).not.toBe(kedua.id)
  })
})

describe('daftarDraf', () => {
  it('hanya mengembalikan draf pengguna itu', () => {
    simpanDraf(2, 'aksi_pesanan', {})
    simpanDraf(4, 'aksi_pesanan', { penugasan_id: 3, aksi: 'terima' })
    simpanDraf(2, 'aksi_pesanan', { penugasan_id: 1, aksi: 'selesai' })
    expect(daftarDraf(2)).toHaveLength(2)
    expect(daftarDraf(4)).toHaveLength(1)
    expect(daftarDraf(1)).toHaveLength(0)
  })

  it('isi localStorage rusak dianggap kosong', () => {
    localStorage.setItem(KUNCI_DRAF, 'bukan json')
    expect(daftarDraf(2)).toEqual([])
  })
})

describe('catatGagal', () => {
  it('menyimpan pesan_gagal', () => {
    const { draf } = simpanDraf(2, 'aksi_pesanan', { penugasan_id: 3, aksi: 'terima' })
    catatGagal(draf.id, 'Aksi terima pesanan tidak bisa dilakukan saat status Dalam proses')
    expect(daftarDraf(2)[0].pesan_gagal).toBe('Aksi terima pesanan tidak bisa dilakukan saat status Dalam proses')
  })
})

describe('hapusDraf', () => {
  it('menghapus satu draf', () => {
    const pertama = simpanDraf(2, 'aksi_pesanan', {}).draf
    const kedua = simpanDraf(2, 'aksi_pesanan', {}).draf
    hapusDraf(pertama.id)
    expect(daftarDraf(2).map((draf) => draf.id)).toEqual([kedua.id])
  })

  it('hapusSemuaDraf mengosongkan semua draf', () => {
    simpanDraf(2, 'aksi_pesanan', {})
    simpanDraf(1, 'inspeksi', { penugasan_id: 3 })
    hapusSemuaDraf()
    expect(daftarDraf(2)).toEqual([])
    expect(daftarDraf(1)).toEqual([])
  })
})

describe('tujuanDraf', () => {
  it('mengirim ke API yang sama dengan form aslinya', () => {
    expect(tujuanDraf({ jenis: 'aksi_pesanan', data: { penugasan_id: 3, aksi: 'tolak', alasan: 'Kayu habis' } })).toEqual({
      alamat: '/api/penugasan/3/aksi',
      metode: 'PUT',
      data: { aksi: 'tolak', alasan: 'Kayu habis' }
    })
    expect(tujuanDraf({ jenis: 'inspeksi', data: { penugasan_id: 3 } }).alamat).toBe('/api/inspeksi')
  })
})
