'use client'
// H-18 Lengkapi Dokumen: nomor dokumen dan foto dokumen wajib (FR-16).
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import InputFoto from '@/komponen/InputFoto.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'
import { validasiDokumen } from '@/aturan/validasi.js'

const PERLU_DILENGKAPI = ['Dokumen dalam proses', 'Tidak valid']

// Isi halaman H-18 Lengkapi Dokumen: nomor dokumen dan foto dokumen wajib (FR-16).
function IsiLengkapi({ id }) {
  const { offline } = useApp()
  const [batch, setBatch] = useState(null)
  const [isian, setIsian] = useState({ no_dokumen: '', foto_dokumen: null })
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  // Tidak ada API detail batch; batch dicari di daftar batch milik bengkel sendiri.
  const muatData = useCallback(async () => {
    const hasil = await panggilApi('/api/batch')
    if (!hasil.ok) return setPesan({ jenis: 'error', teks: hasil.pesan })
    const ditemukan = hasil.data.find((isi) => String(isi.id) === String(id))
    if (!ditemukan) return setPesan({ jenis: 'error', teks: 'Data tidak ditemukan' })
    setBatch(ditemukan)
    setIsian({ no_dokumen: ditemukan.no_dokumen, foto_dokumen: null })
  }, [id])

  useEffect(() => {
    muatData()
  }, [muatData])

  const kembali = (
    <Link href="/perajin/batch" className="tombol tombol-kedua">
      Kembali
    </Link>
  )

  if (!batch) {
    return (
      <>
        <Pesan jenis={pesan.jenis} teks={pesan.teks} />
        {pesan.teks ? kembali : <p>Memuat...</p>}
      </>
    )
  }

  // Simpan nomor dan foto dokumen: validasi (foto wajib), lalu kirim ke API.
  async function simpan(event) {
    event.preventDefault()
    const errorIsian = validasiDokumen(isian)
    setErrors(errorIsian)
    if (Object.keys(errorIsian).length > 0) {
      return document.getElementById(errorIsian.no_dokumen ? 'no_dokumen' : 'foto_dokumen')?.focus()
    }
    setSedangProses(true)
    const hasil = await panggilApi(`/api/batch/${id}/dokumen`, { metode: 'PUT', data: isian })
    setSedangProses(false)
    if (!hasil.ok) {
      setErrors(hasil.errors || {})
      setPesan({ jenis: 'error', teks: hasil.pesan })
      if (hasil.status === 409) await muatData()
      return
    }
    setPesan({ jenis: 'sukses', teks: `Dokumen ${kodeTampil('BCH', batch.id)} dikirim. Status menjadi Menunggu verifikasi` })
    await muatData()
  }

  const bisaDilengkapi = PERLU_DILENGKAPI.includes(batch.status)
  return (
    <>
      <div className="baris-atas">
        <h1>Lengkapi Dokumen {kodeTampil('BCH', batch.id)}</h1>
        <LabelStatus status={batch.status} />
      </div>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      <section className="kotak">
        <dl className="data-ringkas">
          <dt>Jenis bahan</dt>
          <dd>{batch.jenis_bahan}</dd>
          <dt>Pemasok</dt>
          <dd>{batch.pemasok.nama}</dd>
          <dt>Tanggal terima</dt>
          <dd>{formatTanggal(batch.tanggal_terima)}</dd>
          {batch.catatan_verifikasi && <dt>Catatan verifikasi</dt>}
          {batch.catatan_verifikasi && <dd>{batch.catatan_verifikasi}</dd>}
        </dl>
      </section>
      {bisaDilengkapi ? (
        <form className="kotak" onSubmit={simpan} noValidate>
          <div className="isian">
            <label htmlFor="no_dokumen">Nomor dokumen asal</label>
            <input
              id="no_dokumen"
              value={isian.no_dokumen}
              onChange={(event) => setIsian({ ...isian, no_dokumen: event.target.value })}
            />
            {errors.no_dokumen && <p className="error-isian">{errors.no_dokumen}</p>}
          </div>
          <InputFoto
            id="foto_dokumen"
            label="Foto dokumen"
            wajib
            nilai={isian.foto_dokumen}
            onChange={(foto) => setIsian({ ...isian, foto_dokumen: foto })}
            error={errors.foto_dokumen}
          />
          {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
          <button type="submit" className="tombol tombol-utama" disabled={sedangProses || offline}>
            Simpan Dokumen
          </button>
        </form>
      ) : (
        <p className="kotak">Batch ini tidak perlu dilengkapi</p>
      )}
      {kembali}
    </>
  )
}

// Halaman H-18 Lengkapi Dokumen: nomor dokumen dan foto dokumen wajib (FR-16).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanLengkapiDokumen({ params }) {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiLengkapi id={params.id} />
    </HalamanTerlindungi>
  )
}
