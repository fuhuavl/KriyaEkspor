'use client'
// H-13 Profil Bengkel: tombol Open/Close order (FR-09) dan form profil (FR-08).
// Terhubung dengan:
//  - Alamat halaman: /perajin/profil
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, LabelStatus.js
//  - API yang dipanggil (src/app/api/): /api/bengkel/saya, /api/bengkel/saya/order
//  - Memakai: konteks/AppContext.js, lib/api.js, aturan/validasi.js, aturan/nilai.js, lib/format.js
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { validasiProfil } from '@/aturan/validasi.js'
import { JENIS_PRODUK, LOKASI_BENGKEL } from '@/aturan/nilai.js'
import { kodeTampil } from '@/lib/format.js'

const URUTAN_PROFIL = ['nama', 'pemilik', 'lokasi', 'jenis_produk', 'no_hp', 'deskripsi']

// Satu baris isian form profil: label (tanda wajib bisa dimatikan), kolom input (children), dan pesan error.
function Isian({ nama, label, wajib = true, error, children }) {
  return (
    <div className="isian">
      <label htmlFor={nama}>
        {label} {wajib && <span className="wajib">*</span>}
      </label>
      {children}
      {error && <p className="error-isian">{error}</p>}
    </div>
  )
}

// Kotak pilihan (dropdown) dari daftar teks.
function Pilihan({ nama, nilai, daftar, teksKosong, onChange }) {
  return (
    <select id={nama} name={nama} value={nilai} onChange={onChange}>
      <option value="">{teksKosong}</option>
      {daftar.map((isi) => (
        <option key={isi} value={isi}>
          {isi}
        </option>
      ))}
    </select>
  )
}

// Memindahkan kursor ke kolom error pertama menurut urutan kolom.
function fokusPertama(urutan, errors) {
  const pertama = urutan.find((nama) => errors[nama])
  if (pertama) document.getElementById(pertama)?.focus()
}

// Isi halaman H-13 Profil Bengkel: tombol Open/Close order (FR-09) dan form profil (FR-08).
function IsiProfil() {
  const { offline } = useApp()
  const [bengkel, setBengkel] = useState(null)
  const [profil, setProfil] = useState({})
  const [errorProfil, setErrorProfil] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  // Mengambil profil bengkel dari API lalu mengisi form.
  const muatData = useCallback(async () => {
    const hasil = await panggilApi('/api/bengkel/saya')
    if (!hasil.ok) return setPesan({ jenis: 'error', teks: hasil.pesan })
    const data = hasil.data
    setBengkel(data)
    setProfil({ nama: data.nama, pemilik: data.pemilik, lokasi: data.lokasi, jenis_produk: data.jenis_produk, no_hp: data.no_hp, deskripsi: data.deskripsi })
  }, [])

  useEffect(() => {
    muatData()
  }, [muatData])

  // Kirim PUT ke API lalu tampilkan pesan dan muat ulang data.
  async function kirim(alamat, data, setErrors, urutan, teksSukses) {
    setSedangProses(true)
    const hasil = await panggilApi(alamat, { metode: 'PUT', data })
    setSedangProses(false)
    if (!hasil.ok) {
      setErrors(hasil.errors)
      fokusPertama(urutan, hasil.errors)
      return setPesan({ jenis: 'error', teks: hasil.pesan })
    }
    setErrors({})
    setPesan({ jenis: 'sukses', teks: teksSukses })
    await muatData()
  }

  // Simpan profil bengkel: validasi lalu kirim.
  function simpanProfil(event) {
    event.preventDefault()
    const errors = validasiProfil(profil, { adaPenugasanAktif: bengkel.ada_penugasan_aktif, jenisProdukLama: bengkel.jenis_produk })
    setErrorProfil(errors)
    if (Object.keys(errors).length > 0) return fokusPertama(URUTAN_PROFIL, errors)
    kirim('/api/bengkel/saya', profil, setErrorProfil, URUTAN_PROFIL, 'Profil bengkel berhasil disimpan')
  }

  // Buka atau tutup order. Saat tutup, eksportir tidak bisa memesan; pesanan yang sudah masuk tetap jalan.
  function ubahOrder() {
    const buka = !bengkel.buka_order
    kirim('/api/bengkel/saya/order', { buka_order: buka }, () => {}, [], buka ? 'Bengkel sekarang open order' : 'Bengkel sekarang close order')
  }

  // Menyimpan ketikan pengguna di form profil.
  const ubahProfil = (event) => setProfil({ ...profil, [event.target.name]: event.target.value })
  // Atribut standar (id, name, value, onChange) untuk kolom form profil.
  const atribut = (nama) => ({ id: nama, name: nama, value: profil[nama] ?? '', onChange: ubahProfil })

  return (
    <>
      <h1>Profil Bengkel</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      {!bengkel ? (
        !pesan.teks && <p>Memuat...</p>
      ) : (
        <>
          <section className="kotak">
            <h2>Status order</h2>
            <p>
              Sekarang: <LabelStatus status={bengkel.buka_order ? 'Open order' : 'Close order'} />
            </p>
            <p className="catatan">
              Saat close order, eksportir tidak bisa memesan dari bengkel ini. Pesanan yang sudah masuk tetap dikerjakan.
            </p>
            {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
            <button type="button" className="tombol tombol-utama" onClick={ubahOrder} disabled={sedangProses || offline}>
              {bengkel.buka_order ? 'Tutup Order (Close)' : 'Buka Order (Open)'}
            </button>
          </section>

          <form className="kotak" onSubmit={simpanProfil} noValidate>
            <h2>Profil {kodeTampil('BKL', bengkel.id)}</h2>
            <Isian nama="nama" label="Nama bengkel" error={errorProfil.nama}>
              <input {...atribut('nama')} />
            </Isian>
            <Isian nama="pemilik" label="Nama pemilik" error={errorProfil.pemilik}>
              <input {...atribut('pemilik')} />
            </Isian>
            <Isian nama="lokasi" label="Lokasi" error={errorProfil.lokasi}>
              <Pilihan nama="lokasi" nilai={profil.lokasi} daftar={LOKASI_BENGKEL} teksKosong="Pilih lokasi" onChange={ubahProfil} />
            </Isian>
            <Isian nama="jenis_produk" label="Jenis produk" error={errorProfil.jenis_produk}>
              <Pilihan nama="jenis_produk" nilai={profil.jenis_produk} daftar={JENIS_PRODUK} teksKosong="Pilih jenis produk" onChange={ubahProfil} />
            </Isian>
            <Isian nama="no_hp" label="Nomor HP" error={errorProfil.no_hp}>
              <input inputMode="numeric" {...atribut('no_hp')} />
            </Isian>
            <Isian nama="deskripsi" label="Deskripsi" wajib={false} error={errorProfil.deskripsi}>
              <textarea rows={3} {...atribut('deskripsi')} />
            </Isian>
            {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
            <button type="submit" className="tombol tombol-utama" disabled={sedangProses || offline}>
              Simpan Profil
            </button>
          </form>

        </>
      )}
    </>
  )
}

// Halaman H-13 Profil Bengkel: tombol Open/Close order (FR-09) dan form profil (FR-08).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanProfil() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiProfil />
    </HalamanTerlindungi>
  )
}
