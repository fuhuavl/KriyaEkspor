'use client'
// Form pesanan yang dipakai Buat Pesanan (H-23) dan Ubah Pesanan (H-25).
// Jenis produk mengikuti desain atau bengkel tujuan, dan harga tidak diisi eksportir:
// harga diambil dari desain katalog, atau diisi perajin saat menerima pesanan custom.
// onSimpan(data) memanggil API dan mengembalikan hasil panggilApi.
// Terhubung dengan:
//  - Memakai: konteks/AppContext.js, komponen/InputFoto.js, aturan/validasi.js, lib/tanggal.js
//  - Dipakai oleh: app/eksportir/pesanan/[id]/ubah/page.js, app/eksportir/pesanan/baru/page.js
import { useState } from 'react'
import { useApp } from '@/konteks/AppContext.js'
import InputFoto from '@/komponen/InputFoto.js'
import { validasiPesanan } from '@/aturan/validasi.js'
import { hariIni } from '@/lib/tanggal.js'

const URUTAN = ['nama_produk', 'spesifikasi', 'jumlah', 'tenggat', 'foto_referensi']

const KOSONG = { nama_produk: '', spesifikasi: '', jumlah: '', tenggat: '', foto_referensi: null }

// Satu baris isian form: label dengan tanda wajib, kolom input (children), dan pesan error di bawahnya.
function Isian({ nama, label, error, children }) {
  return (
    <div className="isian">
      <label htmlFor={nama}>
        {label} <span className="wajib">*</span>
      </label>
      {children}
      {error && <p className="error-isian">{error}</p>}
    </div>
  )
}

// Form pesanan: validasi di browser dulu, baru kirim lewat onSimpan. jenisProduk hanya ditampilkan.
export default function FormPesanan({ awal, isiAwal, jenisProduk, labelTombol, onSimpan }) {
  const { offline } = useApp()
  const [isian, setIsian] = useState({ ...KOSONG, ...isiAwal, ...awal })
  const [errors, setErrors] = useState({})
  const [sedangProses, setSedangProses] = useState(false)

  // Menyimpan ketikan pengguna ke state isian sesuai nama kolomnya.
  function ubah(event) {
    setIsian({ ...isian, [event.target.name]: event.target.value })
  }

  // Menampilkan pesan error dan memindahkan kursor ke kolom error pertama.
  function tampilkanErrors(daftarError) {
    setErrors(daftarError)
    const pertama = URUTAN.find((nama) => daftarError[nama])
    if (pertama) document.getElementById(pertama)?.focus()
  }

  // Saat tombol simpan ditekan: validasi isian, kirim ke server, lalu tampilkan error atau kosongkan form jika sukses.
  async function tekanSimpan(event) {
    event.preventDefault()
    // Foto referensi yang tidak diganti saat Ubah Pesanan tidak perlu divalidasi ulang.
    const fotoSama = awal && isian.foto_referensi === awal.foto_referensi
    const errorIsian = validasiPesanan({ ...isian, jenis_produk: jenisProduk, foto_referensi: fotoSama ? null : isian.foto_referensi }, hariIni())
    if (Object.keys(errorIsian).length > 0) return tampilkanErrors(errorIsian)
    setSedangProses(true)
    const hasil = await onSimpan(isian)
    setSedangProses(false)
    tampilkanErrors(hasil.ok ? {} : hasil.errors || {})
    if (hasil.ok && !awal) setIsian({ ...KOSONG, ...isiAwal })
  }

  // Atribut standar (id, name, value, onChange) yang dipasang ke setiap kolom input.
  const atribut = (nama) => ({ id: nama, name: nama, value: isian[nama], onChange: ubah })

  return (
    <form className="kotak" onSubmit={tekanSimpan} noValidate>
      <Isian nama="nama_produk" label="Nama produk" error={errors.nama_produk}>
        <input {...atribut('nama_produk')} />
      </Isian>
      <p className="catatan">Jenis produk: {jenisProduk}</p>
      <Isian nama="spesifikasi" label="Spesifikasi" error={errors.spesifikasi}>
        <textarea rows={4} {...atribut('spesifikasi')} />
      </Isian>
      <Isian nama="jumlah" label="Jumlah unit" error={errors.jumlah}>
        <input type="number" inputMode="numeric" {...atribut('jumlah')} />
      </Isian>
      <Isian nama="tenggat" label="Tenggat kirim" error={errors.tenggat}>
        <input type="date" {...atribut('tenggat')} />
      </Isian>
      <InputFoto
        id="foto_referensi"
        label="Foto referensi produk"
        nilai={isian.foto_referensi}
        onChange={(foto) => setIsian({ ...isian, foto_referensi: foto })}
        error={errors.foto_referensi}
      />
      <p className="catatan">Opsional. Foto ini bisa dilihat admin dan perajin.</p>
      {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
      <button type="submit" className="tombol tombol-utama" disabled={sedangProses || offline}>
        {labelTombol}
      </button>
    </form>
  )
}
