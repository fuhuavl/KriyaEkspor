'use client'
// Form pesanan yang dipakai Buat Pesanan (H-23) dan Ubah Pesanan (H-25).
// onSimpan(data) memanggil API dan mengembalikan hasil panggilApi.
// isiDesain: isian awal dari katalog desain (desain_id, nama_produk, jenis_produk), hanya untuk Buat Pesanan.
import { useState } from 'react'
import { useApp } from '@/konteks/AppContext.js'
import { validasiPesanan } from '@/aturan/validasi.js'
import { JENIS_PRODUK } from '@/aturan/nilai.js'
import { hariIni } from '@/lib/tanggal.js'

const URUTAN = ['nama_produk', 'jenis_produk', 'spesifikasi', 'jumlah', 'harga_per_unit', 'tenggat']

const KOSONG = { nama_produk: '', jenis_produk: '', spesifikasi: '', jumlah: '', harga_per_unit: '', tenggat: '' }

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

export default function FormPesanan({ awal, isiDesain, labelTombol, onSimpan }) {
  const { offline } = useApp()
  const [isian, setIsian] = useState({ ...KOSONG, ...isiDesain, ...awal })
  const [errors, setErrors] = useState({})
  const [sedangProses, setSedangProses] = useState(false)

  function ubah(event) {
    setIsian({ ...isian, [event.target.name]: event.target.value })
  }

  function tampilkanErrors(daftarError) {
    setErrors(daftarError)
    const pertama = URUTAN.find((nama) => daftarError[nama])
    if (pertama) document.getElementById(pertama)?.focus()
  }

  async function tekanSimpan(event) {
    event.preventDefault()
    const errorIsian = validasiPesanan(isian, hariIni())
    if (Object.keys(errorIsian).length > 0) return tampilkanErrors(errorIsian)
    setSedangProses(true)
    const hasil = await onSimpan(isian)
    setSedangProses(false)
    tampilkanErrors(hasil.ok ? {} : hasil.errors || {})
    if (hasil.ok && !awal) setIsian({ ...KOSONG, ...isiDesain })
  }

  const atribut = (nama) => ({ id: nama, name: nama, value: isian[nama], onChange: ubah })

  return (
    <form className="kotak" onSubmit={tekanSimpan} noValidate>
      <Isian nama="nama_produk" label="Nama produk" error={errors.nama_produk}>
        <input {...atribut('nama_produk')} />
      </Isian>
      <Isian nama="jenis_produk" label="Jenis produk" error={errors.jenis_produk}>
        <select {...atribut('jenis_produk')}>
          <option value="">Pilih jenis produk</option>
          {JENIS_PRODUK.map((jenis) => (
            <option key={jenis} value={jenis}>
              {jenis}
            </option>
          ))}
        </select>
      </Isian>
      <Isian nama="spesifikasi" label="Spesifikasi" error={errors.spesifikasi}>
        <textarea rows={4} {...atribut('spesifikasi')} />
      </Isian>
      <Isian nama="jumlah" label="Jumlah unit" error={errors.jumlah}>
        <input type="number" inputMode="numeric" {...atribut('jumlah')} />
      </Isian>
      <Isian nama="harga_per_unit" label="Harga per unit (Rp)" error={errors.harga_per_unit}>
        <input type="number" inputMode="numeric" {...atribut('harga_per_unit')} />
      </Isian>
      <Isian nama="tenggat" label="Tenggat kirim" error={errors.tenggat}>
        <input type="date" {...atribut('tenggat')} />
      </Isian>
      {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
      <button type="submit" className="tombol tombol-utama" disabled={sedangProses || offline}>
        {labelTombol}
      </button>
    </form>
  )
}
