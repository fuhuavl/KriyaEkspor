'use client'
// H-11 Pemasok: tabel pemasok, form tambah, pilihan ubah status dokumen (FR-29).
// Tidak ada tombol hapus agar riwayat permintaan bahan tetap utuh.
// Terhubung dengan:
//  - Alamat halaman: /admin/pemasok
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, TabelGeser.js, KotakKosong.js
//  - API yang dipanggil (src/app/api/): /api/pemasok, /api/pemasok/[id]
//  - Memakai: konteks/AppContext.js, lib/api.js, lib/format.js, aturan/validasi.js, aturan/nilai.js
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import TabelGeser from '@/komponen/TabelGeser.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'
import { validasiPemasok } from '@/aturan/validasi.js'
import { STATUS_DOKUMEN_PEMASOK } from '@/aturan/nilai.js'

const URUTAN = ['nama', 'lokasi', 'status_dokumen']
const KOSONG = { nama: '', lokasi: '', status_dokumen: '' }

// Isi halaman H-11 Pemasok: tabel pemasok, form tambah, pilihan ubah status dokumen (FR-29). Tidak ada tombol hapus agar riwayat permintaan bahan tetap utuh.
function IsiPemasok() {
  const { offline } = useApp()
  const [daftar, setDaftar] = useState(null)
  const [isian, setIsian] = useState(KOSONG)
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  // Mengambil daftar pemasok dari API lalu menyimpannya di state.
  const muatData = useCallback(async () => {
    const hasil = await panggilApi('/api/pemasok')
    if (hasil.ok) setDaftar(hasil.data)
    else setPesan({ jenis: 'error', teks: hasil.pesan })
  }, [])

  useEffect(() => {
    muatData()
  }, [muatData])

  // Menampilkan pesan error dan memindahkan kursor ke kolom error pertama.
  function tampilkanErrors(daftarError) {
    setErrors(daftarError)
    const pertama = URUTAN.find((nama) => daftarError[nama])
    if (pertama) document.getElementById(pertama)?.focus()
  }

  // Menambah pemasok baru: validasi (termasuk nama kembar), kirim ke API, lalu muat ulang daftar.
  async function tambah(event) {
    event.preventDefault()
    const errorIsian = validasiPemasok(isian, (daftar || []).map((pemasok) => pemasok.nama))
    if (Object.keys(errorIsian).length > 0) return tampilkanErrors(errorIsian)
    setSedangProses(true)
    const hasil = await panggilApi('/api/pemasok', { metode: 'POST', data: isian })
    setSedangProses(false)
    if (!hasil.ok) {
      tampilkanErrors(hasil.errors || {})
      return setPesan({ jenis: 'error', teks: hasil.pesan })
    }
    setErrors({})
    setIsian(KOSONG)
    setPesan({ jenis: 'sukses', teks: `Pemasok ${isian.nama.trim()} berhasil ditambahkan` })
    await muatData()
  }

  // Mengubah status dokumen satu pemasok lewat API lalu memuat ulang daftar.
  async function ubahStatus(pemasok, status) {
    const hasil = await panggilApi(`/api/pemasok/${pemasok.id}`, { metode: 'PUT', data: { status_dokumen: status } })
    if (hasil.ok) setPesan({ jenis: 'sukses', teks: `Status dokumen ${pemasok.nama} menjadi ${status}` })
    else setPesan({ jenis: 'error', teks: hasil.pesan })
    await muatData()
  }

  // Menyimpan ketikan pengguna di form tambah pemasok ke state isian.
  const ubah = (event) => setIsian({ ...isian, [event.target.name]: event.target.value })

  return (
    <>
      <h1>Pemasok</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      <section className="kotak">
        {!daftar && pesan.jenis !== 'error' && <p>Memuat...</p>}
        {daftar && daftar.length === 0 && <KotakKosong teks="Belum ada pemasok" />}
        {daftar && daftar.length > 0 && (
          <TabelGeser>
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama</th>
                  <th>Lokasi</th>
                  <th>Status dokumen</th>
                  <th>Permintaan bahan</th>
                </tr>
              </thead>
              <tbody>
                {daftar.map((pemasok) => (
                  <tr key={pemasok.id}>
                    <td>{kodeTampil('PMS', pemasok.id)}</td>
                    <td>{pemasok.nama}</td>
                    <td>{pemasok.lokasi}</td>
                    <td>
                      <select
                        aria-label={`Status dokumen ${pemasok.nama}`}
                        value={pemasok.status_dokumen}
                        disabled={offline}
                        onChange={(event) => ubahStatus(pemasok, event.target.value)}
                      >
                        {STATUS_DOKUMEN_PEMASOK.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{pemasok.jumlah_permintaan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TabelGeser>
        )}
      </section>

      <form className="kotak" onSubmit={tambah} noValidate>
        <h2>Tambah Pemasok</h2>
        <div className="isian">
          <label htmlFor="nama">
            Nama pemasok <span className="wajib">*</span>
          </label>
          <input id="nama" name="nama" value={isian.nama} onChange={ubah} />
          {errors.nama && <p className="error-isian">{errors.nama}</p>}
        </div>
        <div className="isian">
          <label htmlFor="lokasi">
            Lokasi <span className="wajib">*</span>
          </label>
          <input id="lokasi" name="lokasi" value={isian.lokasi} onChange={ubah} />
          {errors.lokasi && <p className="error-isian">{errors.lokasi}</p>}
        </div>
        <div className="isian">
          <label htmlFor="status_dokumen">
            Status dokumen <span className="wajib">*</span>
          </label>
          <select id="status_dokumen" name="status_dokumen" value={isian.status_dokumen} onChange={ubah}>
            <option value="">Pilih status dokumen</option>
            {STATUS_DOKUMEN_PEMASOK.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {errors.status_dokumen && <p className="error-isian">{errors.status_dokumen}</p>}
        </div>
        {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
        <button type="submit" className="tombol tombol-utama" disabled={sedangProses || offline}>
          Tambah Pemasok
        </button>
      </form>
    </>
  )
}

// Halaman H-11 Pemasok: tabel pemasok, form tambah, pilihan ubah status dokumen (FR-29). Tidak ada tombol hapus agar riwayat permintaan bahan tetap utuh.
// Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanPemasok() {
  return (
    <HalamanTerlindungi role="admin">
      <IsiPemasok />
    </HalamanTerlindungi>
  )
}
