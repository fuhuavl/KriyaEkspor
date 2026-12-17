// Uji fungsi validasi (Bagian 16.1): login, profil, pesanan, pemasok, inspeksi dan desain.
// Terhubung dengan:
//  - Menguji: aturan/validasi.js
import { describe, it, expect } from 'vitest'
import { validasiDesain, validasiInspeksi, validasiLogin, validasiPemasok, validasiPesanan, validasiProfil } from '@/aturan/validasi.js'

const HARI_INI = '2026-12-16'

describe('validasiLogin', () => {
  it('username kosong ditolak', () => {
    expect(validasiLogin({ username: '', password: 'demo123' }).username).toBe('Username wajib diisi')
  })

  it('password kosong ditolak', () => {
    expect(validasiLogin({ username: 'admin', password: '' }).password).toBe('Password wajib diisi')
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

const PROFIL_VALID = {
  nama: 'Bengkel Rotan Sejahtera',
  pemilik: 'Bagus Prasetyo',
  lokasi: 'Yogyakarta',
  jenis_produk: 'Rotan',
  no_hp: '081234567803',
  deskripsi: ''
}

describe('validasiProfil', () => {
  it('nomor HP berisi huruf ditolak', () => {
    const errors = validasiProfil({ ...PROFIL_VALID, no_hp: '08123abc5678' })
    expect(errors.no_hp).toBe('Nomor HP harus 10–13 digit angka')
  })

  it('jenis produk tidak bisa diubah selama ada penugasan aktif', () => {
    const errors = validasiProfil(
      { ...PROFIL_VALID, jenis_produk: 'Furnitur kayu' },
      { adaPenugasanAktif: true, jenisProdukLama: 'Rotan' }
    )
    expect(errors.jenis_produk).toBe('Jenis produk tidak bisa diubah selama ada penugasan aktif')
  })

  it('data valid menghasilkan errors kosong', () => {
    expect(validasiProfil(PROFIL_VALID, { adaPenugasanAktif: true, jenisProdukLama: 'Rotan' })).toEqual({})
  })
})

const PESANAN_VALID = {
  nama_produk: 'Meja Makan Jati 6 Kursi',
  jenis_produk: 'Furnitur kayu',
  spesifikasi: 'Meja jati 180 x 90 cm dengan 6 kursi',
  jumlah: '20',
  tenggat: '2026-12-17'
}

describe('validasiPesanan', () => {
  it('tenggat hari ini ditolak', () => {
    const errors = validasiPesanan({ ...PESANAN_VALID, tenggat: HARI_INI }, HARI_INI)
    expect(errors.tenggat).toBe('Tenggat paling cepat besok')
  })

  it('spesifikasi 9 karakter ditolak', () => {
    const errors = validasiPesanan({ ...PESANAN_VALID, spesifikasi: '123456789' }, HARI_INI)
    expect(errors.spesifikasi).toBe('Spesifikasi minimal 10 karakter agar jelas bagi bengkel')
  })

  it('jumlah di luar batas ditolak, harga tidak diisi eksportir', () => {
    const errors = validasiPesanan({ ...PESANAN_VALID, jumlah: '10001' }, HARI_INI)
    expect(errors.jumlah).toBe('Jumlah harus 1–10.000 unit')
    expect(errors.harga_per_unit).toBeUndefined()
  })

  it('data valid menghasilkan errors kosong', () => {
    expect(validasiPesanan(PESANAN_VALID, HARI_INI)).toEqual({})
  })
})

describe('validasiPemasok', () => {
  it('nama pemasok ganda tanpa membedakan huruf besar kecil ditolak', () => {
    const errors = validasiPemasok(
      { nama: ' pak darmo (pemasok kecil) ', lokasi: 'Jepara', status_dokumen: 'Dalam proses' },
      ['Pak Darmo (pemasok kecil)']
    )
    expect(errors.nama).toBe('Nama pemasok sudah terdaftar')
  })

  it('data valid menghasilkan errors kosong', () => {
    expect(validasiPemasok({ nama: 'CV Mitra Kayu', lokasi: 'Jepara', status_dokumen: 'Lengkap' }, ['Pak Darmo'])).toEqual({})
  })
})

const FOTO = 'data:image/jpeg;base64,AAAA'
const CHECKLIST_SESUAI = { cek_ukuran: true, cek_kadar_air: true, cek_konstruksi: true, cek_finishing: true, cek_permukaan: true }

describe('validasiInspeksi', () => {
  it('butir yang belum dipilih ditolak', () => {
    expect(validasiInspeksi({ ...CHECKLIST_SESUAI, cek_ukuran: null }).checklist).toBe('Semua butir checklist wajib dipilih')
  })

  it('butir Tidak sesuai dengan catatan tanpa foto diterima (foto hasil dari perajin)', () => {
    expect(validasiInspeksi({ ...CHECKLIST_SESUAI, cek_finishing: false, catatan: 'Finishing belang' })).toEqual({})
  })

  it('butir Tidak sesuai tanpa catatan ditolak', () => {
    const errors = validasiInspeksi({ ...CHECKLIST_SESUAI, cek_finishing: false })
    expect(errors.catatan).toBe('Catatan wajib diisi jika ada butir tidak sesuai')
  })

  it('semua Sesuai tanpa catatan valid', () => {
    expect(validasiInspeksi(CHECKLIST_SESUAI)).toEqual({})
  })

})

describe('validasiDesain', () => {
  const DESAIN_VALID = { nama: 'Kursi Rotan Bulat', jenis_produk: 'Rotan', deskripsi: 'Kursi rotan anyam bulat', harga_per_unit: '350000', foto: FOTO }

  it('desain tanpa foto ditolak', () => {
    expect(validasiDesain({ ...DESAIN_VALID, foto: null }).foto).toBe('Foto desain wajib diunggah')
  })

  it('nama 2 karakter ditolak', () => {
    expect(validasiDesain({ ...DESAIN_VALID, nama: 'Ku' }).nama).toBe('Nama desain minimal 3 karakter')
  })

  it('harga per unit kosong ditolak', () => {
    expect(validasiDesain({ ...DESAIN_VALID, harga_per_unit: '' }).harga_per_unit).toBe('Harga per unit harus Rp1.000–Rp100.000.000')
  })

  it('data valid menghasilkan errors kosong', () => {
    expect(validasiDesain(DESAIN_VALID)).toEqual({})
  })
})

