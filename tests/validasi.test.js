// Uji fungsi validasi (Bagian 16.1). Tahap 3: login, profil, kapasitas, pesanan, batch,
// verifikasi, harga pokok, pemasok. Kasus inspeksi ditambahkan di Tahap 4.
import { describe, it, expect } from 'vitest'
import {
  validasiBatch,
  validasiDokumen,
  validasiHargaPokok,
  validasiKapasitas,
  validasiLogin,
  validasiPemasok,
  validasiPesanan,
  validasiProfil,
  validasiVerifikasi
} from '@/aturan/validasi.js'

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

describe('validasiKapasitas', () => {
  it('kapasitas lebih kecil dari unit terpakai ditolak', () => {
    const errors = validasiKapasitas({ kapasitas_per_bulan: '20', jumlah_pekerja: '8' }, 30)
    expect(errors.kapasitas_per_bulan).toBe(
      'Kapasitas tidak boleh lebih kecil dari unit yang sedang dikerjakan (30 unit)'
    )
  })

  it('kapasitas desimal dan pekerja 0 ditolak', () => {
    const errors = validasiKapasitas({ kapasitas_per_bulan: '40.5', jumlah_pekerja: '0' }, 0)
    expect(errors.kapasitas_per_bulan).toBe('Kapasitas harus 1–1000 unit')
    expect(errors.jumlah_pekerja).toBe('Jumlah pekerja harus 1–200 orang')
  })

  it('data valid menghasilkan errors kosong', () => {
    expect(validasiKapasitas({ kapasitas_per_bulan: '50', jumlah_pekerja: '8' }, 30)).toEqual({})
  })
})

const PESANAN_VALID = {
  nama_produk: 'Meja Makan Jati 6 Kursi',
  jenis_produk: 'Furnitur kayu',
  spesifikasi: 'Meja jati 180 x 90 cm dengan 6 kursi',
  jumlah: '20',
  harga_per_unit: '4500000',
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

  it('jumlah dan harga di luar batas ditolak', () => {
    const errors = validasiPesanan({ ...PESANAN_VALID, jumlah: '10001', harga_per_unit: '999' }, HARI_INI)
    expect(errors.jumlah).toBe('Jumlah harus 1–10.000 unit')
    expect(errors.harga_per_unit).toBe('Harga per unit harus Rp1.000–Rp100.000.000')
  })

  it('data valid menghasilkan errors kosong', () => {
    expect(validasiPesanan(PESANAN_VALID, HARI_INI)).toEqual({})
  })
})

const BATCH_VALID = {
  jenis_bahan: 'Jati',
  volume: '2.5',
  satuan: 'm³',
  pemasok_id: '1',
  tanggal_terima: HARI_INI,
  no_dokumen: '',
  foto_dokumen: null
}

describe('validasiBatch', () => {
  it('volume 0 ditolak', () => {
    expect(validasiBatch({ ...BATCH_VALID, volume: '0' }, HARI_INI).volume).toBe('Volume harus lebih dari 0')
  })

  it('tanggal terima besok ditolak', () => {
    const errors = validasiBatch({ ...BATCH_VALID, tanggal_terima: '2026-12-17' }, HARI_INI)
    expect(errors.tanggal_terima).toBe('Tanggal terima tidak boleh setelah hari ini')
  })

  it('isian pilihan kosong ditolak', () => {
    const errors = validasiBatch({ ...BATCH_VALID, jenis_bahan: '', satuan: '', pemasok_id: '' }, HARI_INI)
    expect(errors).toMatchObject({ jenis_bahan: 'Pilih jenis bahan', satuan: 'Pilih satuan', pemasok_id: 'Pilih pemasok' })
  })

  it('foto bukan data URL gambar ditolak', () => {
    const errors = validasiBatch({ ...BATCH_VALID, foto_dokumen: 'data:application/pdf;base64,AAA' }, HARI_INI)
    expect(errors.foto_dokumen).toBe('Foto terlalu besar atau tidak valid')
  })

  it('data valid dengan volume desimal menghasilkan errors kosong', () => {
    expect(validasiBatch(BATCH_VALID, HARI_INI)).toEqual({})
  })
})

describe('validasiDokumen', () => {
  it('tanpa foto ditolak', () => {
    expect(validasiDokumen({ no_dokumen: 'SKSHH-1', foto_dokumen: null }).foto_dokumen).toBe('Foto dokumen wajib diunggah')
  })

  it('data valid menghasilkan errors kosong', () => {
    expect(validasiDokumen({ no_dokumen: '', foto_dokumen: 'data:image/jpeg;base64,AAA' })).toEqual({})
  })
})

describe('validasiVerifikasi', () => {
  it('Tidak valid tanpa catatan ditolak', () => {
    expect(validasiVerifikasi({ keputusan: 'Tidak valid', catatan: '  ' }).catatan).toBe('Tulis alasan batch tidak valid')
  })

  it('keputusan kosong ditolak', () => {
    expect(validasiVerifikasi({ keputusan: '', catatan: '' }).keputusan).toBe('Pilih keputusan verifikasi')
  })

  it('Valid tanpa catatan menghasilkan errors kosong', () => {
    expect(validasiVerifikasi({ keputusan: 'Valid', catatan: '' })).toEqual({})
  })
})

describe('validasiHargaPokok dan validasiPemasok', () => {
  it('harga pokok 0 ditolak', () => {
    expect(validasiHargaPokok({ harga_pokok_per_unit: '0' }).harga_pokok_per_unit).toBe('Harga pokok harus angka lebih dari 0')
  })

  it('nama pemasok ganda tanpa membedakan huruf besar kecil ditolak', () => {
    const errors = validasiPemasok(
      { nama: ' pak darmo (pemasok kecil) ', lokasi: 'Jepara', status_dokumen: 'Dalam proses' },
      ['Pak Darmo (pemasok kecil)']
    )
    expect(errors.nama).toBe('Nama pemasok sudah terdaftar')
  })

  it('data valid menghasilkan errors kosong', () => {
    expect(validasiHargaPokok({ harga_pokok_per_unit: '3800000' })).toEqual({})
    expect(validasiPemasok({ nama: 'CV Mitra Kayu', lokasi: 'Jepara', status_dokumen: 'Lengkap' }, ['Pak Darmo'])).toEqual({})
  })
})
