'use client'
// H-20 Tambah Desain: nama, jenis produk, deskripsi dan foto wajib (FR-17).
import Link from 'next/link'
import { useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import InputFoto from '@/komponen/InputFoto.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'
import { validasiDesain } from '@/aturan/validasi.js'
import { JENIS_PRODUK } from '@/aturan/nilai.js'

const URUTAN = ['nama', 'jenis_produk', 'deskripsi', 'foto']
const KOSONG = { nama: '', jenis_produk: '', deskripsi: '', foto: null }

// Satu baris isian form desain: label dengan tanda wajib, kolom input (children), dan pesan error di bawahnya.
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

// Isi halaman H-20 Tambah Desain: nama, jenis produk, deskripsi dan foto wajib (FR-17).
function IsiTambahDesain() {
  const { offline } = useApp()
  const [isian, setIsian] = useState(KOSONG)
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  // Menampilkan pesan error dan memindahkan kursor ke kolom error pertama.
  function tampilkanErrors(daftarError) {
    setErrors(daftarError)
    const pertama = URUTAN.find((nama) => daftarError[nama])
    if (pertama) document.getElementById(pertama)?.focus()
  }

  // Simpan desain baru: validasi (foto wajib), lalu kirim ke API.
  async function simpan(event) {
    event.preventDefault()
    const errorIsian = validasiDesain(isian)
    if (Object.keys(errorIsian).length > 0) return tampilkanErrors(errorIsian)
    setSedangProses(true)
    const hasil = await panggilApi('/api/desain', { metode: 'POST', data: isian })
    setSedangProses(false)
    if (!hasil.ok) {
      tampilkanErrors(hasil.errors || {})
      return setPesan({ jenis: 'error', teks: hasil.pesan })
    }
    setErrors({})
    setIsian(KOSONG)
    setPesan({ jenis: 'sukses', teks: `Desain ${kodeTampil('DSN', hasil.data.id)} berhasil disimpan` })
  }

  // Menyimpan ketikan pengguna ke state isian.
  const ubah = (event) => setIsian({ ...isian, [event.target.name]: event.target.value })
  // Atribut standar (id, name, value, onChange) yang dipasang ke setiap kolom input.
  const atribut = (nama) => ({ id: nama, name: nama, value: isian[nama], onChange: ubah })

  return (
    <>
      <h1>Tambah Desain</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      <form className="kotak" onSubmit={simpan} noValidate>
        <Isian nama="nama" label="Nama desain" error={errors.nama}>
          <input {...atribut('nama')} />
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
        <Isian nama="deskripsi" label="Deskripsi" error={errors.deskripsi}>
          <textarea rows={3} {...atribut('deskripsi')} />
        </Isian>
        <InputFoto id="foto" label="Foto desain" wajib nilai={isian.foto} onChange={(foto) => setIsian({ ...isian, foto })} error={errors.foto} />
        <p className="catatan">Gambar desain hanya terlihat oleh bengkel Anda dan bengkel yang ditugaskan.</p>
        {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
        <div className="baris-tombol">
          <button type="submit" className="tombol tombol-utama" disabled={sedangProses || offline}>
            Simpan Desain
          </button>
          <Link href="/perajin/desain" className="tombol tombol-kedua">
            Kembali
          </Link>
        </div>
      </form>
    </>
  )
}

// Halaman H-20 Tambah Desain: nama, jenis produk, deskripsi dan foto wajib (FR-17).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanTambahDesain() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiTambahDesain />
    </HalamanTerlindungi>
  )
}
