'use client'
// H-13 Profil Bengkel: form profil (FR-08) dan form kapasitas (FR-09).
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { validasiKapasitas, validasiProfil } from '@/aturan/validasi.js'
import { JENIS_PRODUK, LOKASI_BENGKEL } from '@/aturan/nilai.js'
import { kodeTampil } from '@/lib/format.js'

const URUTAN_PROFIL = ['nama', 'pemilik', 'lokasi', 'jenis_produk', 'no_hp', 'deskripsi']
const URUTAN_KAPASITAS = ['kapasitas_per_bulan', 'jumlah_pekerja']

// Satu baris isian form profil/kapasitas: label (tanda wajib bisa dimatikan), kolom input (children), dan pesan error.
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

// Isi halaman H-13 Profil Bengkel: form profil (FR-08) dan form kapasitas (FR-09).
function IsiProfil() {
  const { offline } = useApp()
  const [bengkel, setBengkel] = useState(null)
  const [profil, setProfil] = useState({})
  const [kapasitas, setKapasitas] = useState({})
  const [errorProfil, setErrorProfil] = useState({})
  const [errorKapasitas, setErrorKapasitas] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  // Mengambil profil dan kapasitas bengkel dari API lalu mengisi kedua form.
  const muatData = useCallback(async () => {
    const hasil = await panggilApi('/api/bengkel/saya')
    if (!hasil.ok) return setPesan({ jenis: 'error', teks: hasil.pesan })
    const data = hasil.data
    setBengkel(data)
    setProfil({ nama: data.nama, pemilik: data.pemilik, lokasi: data.lokasi, jenis_produk: data.jenis_produk, no_hp: data.no_hp, deskripsi: data.deskripsi })
    setKapasitas({ kapasitas_per_bulan: String(data.kapasitas_per_bulan), jumlah_pekerja: String(data.jumlah_pekerja) })
  }, [])

  useEffect(() => {
    muatData()
  }, [muatData])

  // Fungsi bersama form profil dan kapasitas: kirim PUT ke API lalu tampilkan pesan dan muat ulang data.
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

  // Simpan kapasitas dan jumlah pekerja: validasi lalu kirim.
  function simpanKapasitas(event) {
    event.preventDefault()
    const errors = validasiKapasitas(kapasitas, bengkel.unit_terpakai)
    setErrorKapasitas(errors)
    if (Object.keys(errors).length > 0) return fokusPertama(URUTAN_KAPASITAS, errors)
    kirim('/api/bengkel/saya/kapasitas', kapasitas, setErrorKapasitas, URUTAN_KAPASITAS, 'Kapasitas berhasil disimpan')
  }

  // Menyimpan ketikan pengguna di form profil.
  const ubahProfil = (event) => setProfil({ ...profil, [event.target.name]: event.target.value })
  // Menyimpan ketikan pengguna di form kapasitas.
  const ubahKapasitas = (event) => setKapasitas({ ...kapasitas, [event.target.name]: event.target.value })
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

          <form className="kotak" onSubmit={simpanKapasitas} noValidate>
            <h2>Kapasitas</h2>
            <dl className="data-ringkas">
              <dt>Unit terpakai</dt>
              <dd>{bengkel.unit_terpakai} unit</dd>
              <dt>Sisa kapasitas</dt>
              <dd>{bengkel.sisa_kapasitas} unit</dd>
            </dl>
            <br />
            <Isian nama="kapasitas_per_bulan" label="Kapasitas per bulan (unit)" error={errorKapasitas.kapasitas_per_bulan}>
              <input id="kapasitas_per_bulan" name="kapasitas_per_bulan" type="number" inputMode="numeric" value={kapasitas.kapasitas_per_bulan ?? ''} onChange={ubahKapasitas} />
            </Isian>
            <Isian nama="jumlah_pekerja" label="Jumlah pekerja (orang)" error={errorKapasitas.jumlah_pekerja}>
              <input id="jumlah_pekerja" name="jumlah_pekerja" type="number" inputMode="numeric" value={kapasitas.jumlah_pekerja ?? ''} onChange={ubahKapasitas} />
            </Isian>
            {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
            <button type="submit" className="tombol tombol-utama" disabled={sedangProses || offline}>
              Simpan Kapasitas
            </button>
          </form>
        </>
      )}
    </>
  )
}

// Halaman H-13 Profil Bengkel: form profil (FR-08) dan form kapasitas (FR-09).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanProfil() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiProfil />
    </HalamanTerlindungi>
  )
}
