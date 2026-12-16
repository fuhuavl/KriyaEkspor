// @vitest-environment jsdom
// Uji draf offline di localStorage (Bagian 16.1).
import { beforeEach, describe, it, expect } from 'vitest'
import { catatGagal, daftarDraf, hapusDraf, hapusSemuaDraf, KUNCI_DRAF, simpanDraf, tujuanDraf } from '@/lib/draf.js'

beforeEach(() => {
  localStorage.clear()
})

describe('simpanDraf', () => {
  it('menyimpan draf per pengguna', () => {
    const hasil = simpanDraf(2, 'batch', { jenis_bahan: 'Jati' })
    expect(hasil.ok).toBe(true)
    expect(hasil.draf.id).toMatch(/^DRF-\d+$/)
    expect(hasil.draf.pengguna_id).toBe(2)
    expect(hasil.draf.pesan_gagal).toBeNull()
    expect(JSON.parse(localStorage.getItem(KUNCI_DRAF))).toHaveLength(1)
  })

  it('dua draf yang dibuat bersamaan mendapat id berbeda', () => {
    const pertama = simpanDraf(2, 'batch', {}).draf
    const kedua = simpanDraf(2, 'batch', {}).draf
    expect(pertama.id).not.toBe(kedua.id)
  })
})

describe('daftarDraf', () => {
  it('hanya mengembalikan draf pengguna itu', () => {
    simpanDraf(2, 'batch', {})
    simpanDraf(4, 'status_produksi', { penugasan_id: 3, status: 'Rakit' })
    simpanDraf(2, 'status_produksi', { penugasan_id: 1, status: 'Potong' })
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
    const { draf } = simpanDraf(2, 'status_produksi', { penugasan_id: 3, status: 'Rakit' })
    catatGagal(draf.id, 'Penugasan sudah lolos inspeksi dan tidak bisa diubah')
    expect(daftarDraf(2)[0].pesan_gagal).toBe('Penugasan sudah lolos inspeksi dan tidak bisa diubah')
  })
})

describe('hapusDraf', () => {
  it('menghapus satu draf', () => {
    const pertama = simpanDraf(2, 'batch', {}).draf
    const kedua = simpanDraf(2, 'batch', {}).draf
    hapusDraf(pertama.id)
    expect(daftarDraf(2).map((draf) => draf.id)).toEqual([kedua.id])
  })

  it('hapusSemuaDraf mengosongkan semua draf', () => {
    simpanDraf(2, 'batch', {})
    simpanDraf(1, 'inspeksi', { penugasan_id: 3 })
    hapusSemuaDraf()
    expect(daftarDraf(2)).toEqual([])
    expect(daftarDraf(1)).toEqual([])
  })
})

describe('tujuanDraf', () => {
  it('mengirim ke API yang sama dengan form aslinya', () => {
    expect(tujuanDraf({ jenis: 'batch', data: { volume: 4 } })).toEqual({ alamat: '/api/batch', metode: 'POST', data: { volume: 4 } })
    expect(tujuanDraf({ jenis: 'status_produksi', data: { penugasan_id: 3, status: 'Rakit', catatan: '' } })).toEqual({
      alamat: '/api/penugasan/3/status',
      metode: 'PUT',
      data: { status: 'Rakit', catatan: '' }
    })
    expect(tujuanDraf({ jenis: 'inspeksi', data: { penugasan_id: 3 } }).alamat).toBe('/api/inspeksi')
  })
})
