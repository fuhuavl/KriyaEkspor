'use client'
// H-17 Catat Batch: form batch dengan foto (FR-15). Saat offline disimpan sebagai draf (FR-05).
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import InputFoto from '@/komponen/InputFoto.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { simpanDraf } from '@/lib/draf.js'
import { kodeTampil } from '@/lib/format.js'
import { hariIni } from '@/lib/tanggal.js'
import { validasiBatch } from '@/aturan/validasi.js'
import { JENIS_BAHAN, SATUAN_VOLUME } from '@/aturan/nilai.js'

const URUTAN = ['jenis_bahan', 'volume', 'satuan', 'pemasok_id', 'tanggal_terima', 'no_dokumen', 'foto_dokumen']

// Isian form batch yang masih kosong (tanggal terima diisi hari ini).
function kosong() {
  return { jenis_bahan: '', volume: '', satuan: '', pemasok_id: '', tanggal_terima: hariIni(), no_dokumen: '', foto_dokumen: null }
}

// Satu baris isian form batch: label dengan tanda wajib, kolom input (children), dan pesan error di bawahnya.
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

// Isi halaman H-17 Catat Batch: form batch dengan foto (FR-15). Saat offline disimpan sebagai draf (FR-05).
function IsiCatatBatch() {
  const { pengguna, offline, segarkanDraf } = useApp()
  const [daftarPemasok, setDaftarPemasok] = useState([])
  const [isian, setIsian] = useState(kosong)
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  useEffect(() => {
    panggilApi('/api/pemasok').then((hasil) => {
      if (hasil.ok) setDaftarPemasok(hasil.data)
      else setPesan({ jenis: 'error', teks: hasil.pesan })
    })
  }, [])

  // Menampilkan pesan error dan memindahkan kursor ke kolom error pertama.
  function tampilkanErrors(daftarError) {
    setErrors(daftarError)
    const pertama = URUTAN.find((nama) => daftarError[nama])
    if (pertama) document.getElementById(pertama)?.focus()
  }

  // Simpan batch: validasi; offline disimpan sebagai draf, online dikirim ke API.
  async function simpan(event) {
    event.preventDefault()
    const errorIsian = validasiBatch(isian, hariIni())
    if (Object.keys(errorIsian).length > 0) return tampilkanErrors(errorIsian)
    if (offline) {
      const hasilDraf = simpanDraf(pengguna.id, 'batch', isian)
      if (!hasilDraf.ok) return setPesan({ jenis: 'error', teks: hasilDraf.pesan })
      setErrors({})
      setIsian(kosong())
      segarkanDraf()
      return setPesan({ jenis: 'sukses', teks: 'Tersimpan sebagai draf. Kirim saat sudah online.' })
    }
    setSedangProses(true)
    const hasil = await panggilApi('/api/batch', { metode: 'POST', data: isian })
    setSedangProses(false)
    if (!hasil.ok) {
      tampilkanErrors(hasil.errors || {})
      return setPesan({ jenis: 'error', teks: hasil.pesan })
    }
    setErrors({})
    setIsian(kosong())
    setPesan({ jenis: 'sukses', teks: `Batch ${kodeTampil('BCH', hasil.data.id)} berhasil dicatat (${hasil.data.status})` })
  }

  // Menyimpan ketikan pengguna ke state isian.
  const ubah = (event) => setIsian({ ...isian, [event.target.name]: event.target.value })
  // Atribut standar (id, name, value, onChange) yang dipasang ke setiap kolom input.
  const atribut = (nama) => ({ id: nama, name: nama, value: isian[nama], onChange: ubah })

  // Kotak pilihan (dropdown) dari daftar teks.
  function Pilihan({ nama, teksKosong, daftar }) {
    return (
      <select {...atribut(nama)}>
        <option value="">{teksKosong}</option>
        {daftar.map((isi) => (
          <option key={isi} value={isi}>
            {isi}
          </option>
        ))}
      </select>
    )
  }

  return (
    <>
      <h1>Catat Batch</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      <form className="kotak" onSubmit={simpan} noValidate>
        <Isian nama="jenis_bahan" label="Jenis bahan" error={errors.jenis_bahan}>
          {Pilihan({ nama: 'jenis_bahan', teksKosong: 'Pilih jenis bahan', daftar: JENIS_BAHAN })}
        </Isian>
        <Isian nama="volume" label="Volume" error={errors.volume}>
          <input type="number" inputMode="decimal" step="any" {...atribut('volume')} />
        </Isian>
        <Isian nama="satuan" label="Satuan" error={errors.satuan}>
          {Pilihan({ nama: 'satuan', teksKosong: 'Pilih satuan', daftar: SATUAN_VOLUME })}
        </Isian>
        <Isian nama="pemasok_id" label="Pemasok" error={errors.pemasok_id}>
          <select {...atribut('pemasok_id')}>
            <option value="">Pilih pemasok</option>
            {daftarPemasok.map((pemasok) => (
              <option key={pemasok.id} value={pemasok.id}>
                {pemasok.nama}
                {pemasok.status_dokumen === 'Dalam proses' ? ' (dokumen dalam proses)' : ''}
              </option>
            ))}
          </select>
        </Isian>
        <Isian nama="tanggal_terima" label="Tanggal terima" error={errors.tanggal_terima}>
          <input type="date" max={hariIni()} {...atribut('tanggal_terima')} />
        </Isian>
        <Isian nama="no_dokumen" label="Nomor dokumen asal" wajib={false} error={errors.no_dokumen}>
          <input {...atribut('no_dokumen')} />
        </Isian>
        <InputFoto
          id="foto_dokumen"
          label="Foto dokumen"
          nilai={isian.foto_dokumen}
          onChange={(foto) => setIsian({ ...isian, foto_dokumen: foto })}
          error={errors.foto_dokumen}
        />
        <p className="catatan">Tanpa foto, batch berstatus Dokumen dalam proses dan bisa dilengkapi nanti.</p>
        <div className="baris-tombol">
          <button type="submit" className="tombol tombol-utama" disabled={sedangProses}>
            {offline ? 'Simpan sebagai Draf' : 'Simpan'}
          </button>
          <Link href="/perajin/batch" className="tombol tombol-kedua">
            Kembali
          </Link>
        </div>
      </form>
    </>
  )
}

// Halaman H-17 Catat Batch: form batch dengan foto (FR-15). Saat offline disimpan sebagai draf (FR-05).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanCatatBatch() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiCatatBatch />
    </HalamanTerlindungi>
  )
}
