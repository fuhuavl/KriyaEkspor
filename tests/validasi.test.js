// Uji fungsi validasi (Bagian 16.1). Tahap 1: validasi login.
// Kasus wajib untuk form lain ditambahkan di tahap berikutnya.
import { describe, it, expect } from 'vitest'
import { validasiLogin } from '@/aturan/validasi.js'

describe('validasiLogin', () => {
  it('username kosong ditolak', () => {
    const errors = validasiLogin({ username: '', password: 'demo123' })
    expect(errors.username).toBe('Username wajib diisi')
  })

  it('password kosong ditolak', () => {
    const errors = validasiLogin({ username: 'admin', password: '' })
    expect(errors.password).toBe('Password wajib diisi')
  })

  it('isian berisi spasi saja dianggap kosong', () => {
    const errors = validasiLogin({ username: '   ', password: '   ' })
    expect(errors.username).toBe('Username wajib diisi')
    expect(errors.password).toBe('Password wajib diisi')
  })

  it('data valid menghasilkan errors kosong', () => {
    expect(validasiLogin({ username: 'admin', password: 'demo123' })).toEqual({})
  })
})
