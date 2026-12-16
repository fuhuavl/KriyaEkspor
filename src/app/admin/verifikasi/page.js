'use client'
// H-07 Verifikasi Batch: kartu batch Menunggu verifikasi dengan foto, Valid/Tidak valid, catatan (FR-26).
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'
import { validasiVerifikasi } from '@/aturan/validasi.js'

// Kartu satu batch yang menunggu verifikasi: foto dokumen, pilihan Valid atau Tidak valid, dan catatan.
function KartuBatch({ batch, onSelesai }) {
  const { offline } = useApp()
  const [isian, setIsian] = useState({ keputusan: '', catatan: '' })
  const [errors, setErrors] = useState({})
  const [sedangProses, setSedangProses] = useState(false)
  const awalan = `batch_${batch.id}`

  // Simpan keputusan verifikasi: validasi (catatan wajib jika Tidak valid), lalu kirim ke API.
  async function simpan(event) {
    event.preventDefault()
    const errorIsian = validasiVerifikasi(isian)
    setErrors(errorIsian)
    if (Object.keys(errorIsian).length > 0) {
      const pertama = errorIsian.keputusan ? `${awalan}_Valid` : `${awalan}_catatan`
      return document.getElementById(pertama)?.focus()
    }
    setSedangProses(true)
    const hasil = await panggilApi(`/api/batch/${batch.id}/verifikasi`, { metode: 'PUT', data: isian })
    setSedangProses(false)
    if (!hasil.ok) setErrors(hasil.errors || {})
    onSelesai(hasil, batch, isian.keputusan)
  }

  return (
    <form className="kotak" onSubmit={simpan} noValidate>
      <h2>{kodeTampil('BCH', batch.id)}</h2>
      <dl className="data-ringkas">
        <dt>Bengkel</dt>
        <dd>
          {kodeTampil('BKL', batch.bengkel.id)} {batch.bengkel.nama}
        </dd>
        <dt>Pemasok</dt>
        <dd>
          {batch.pemasok.nama}
          {batch.pemasok.status_dokumen === 'Dalam proses' ? ' (dokumen dalam proses)' : ''}
        </dd>
        <dt>Jenis bahan</dt>
        <dd>{batch.jenis_bahan}</dd>
        <dt>Volume</dt>
        <dd>
          {String(batch.volume).replace('.', ',')} {batch.satuan}
        </dd>
        <dt>Tanggal terima</dt>
        <dd>{formatTanggal(batch.tanggal_terima)}</dd>
        <dt>Nomor dokumen</dt>
        <dd>{batch.no_dokumen || '-'}</dd>
      </dl>
      {batch.foto_dokumen ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="foto-dokumen" src={batch.foto_dokumen} alt={`Foto dokumen ${kodeTampil('BCH', batch.id)}`} />
      ) : (
        <p className="catatan">Belum ada foto dokumen</p>
      )}
      <br />
      <div className="isian">
        <label>
          Keputusan <span className="wajib">*</span>
        </label>
        <div className="pilihan-radio">
          {['Valid', 'Tidak valid'].map((pilihan) => (
            <label key={pilihan}>
              <input
                id={`${awalan}_${pilihan === 'Valid' ? 'Valid' : 'Tidak'}`}
                type="radio"
                name={`${awalan}_keputusan`}
                checked={isian.keputusan === pilihan}
                onChange={() => setIsian({ ...isian, keputusan: pilihan })}
              />
              {pilihan}
            </label>
          ))}
        </div>
        {errors.keputusan && <p className="error-isian">{errors.keputusan}</p>}
      </div>
      <div className="isian">
        <label htmlFor={`${awalan}_catatan`}>Catatan verifikasi</label>
        <textarea
          id={`${awalan}_catatan`}
          rows={2}
          value={isian.catatan}
          onChange={(event) => setIsian({ ...isian, catatan: event.target.value })}
        />
        {errors.catatan && <p className="error-isian">{errors.catatan}</p>}
      </div>
      {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
      <button type="submit" className="tombol tombol-utama" disabled={sedangProses || offline}>
        Simpan Verifikasi
      </button>
    </form>
  )
}

// Isi halaman H-07 Verifikasi Batch: kartu batch Menunggu verifikasi dengan foto, Valid/Tidak valid, catatan (FR-26).
function IsiVerifikasi() {
  const [daftar, setDaftar] = useState(null)
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })

  // Mengambil daftar batch berstatus Menunggu verifikasi dari API.
  const muatData = useCallback(async () => {
    const hasil = await panggilApi(`/api/batch?status=${encodeURIComponent('Menunggu verifikasi')}`)
    if (hasil.ok) setDaftar(hasil.data)
    else setPesan({ jenis: 'error', teks: hasil.pesan })
  }, [])

  useEffect(() => {
    muatData()
  }, [muatData])

  // Setelah simpan: tampilkan pesan sukses atau error, dan muat ulang daftar jika data sudah berubah.
  async function setelahSimpan(hasil, batch, keputusan) {
    if (hasil.ok) {
      setPesan({ jenis: 'sukses', teks: `${kodeTampil('BCH', batch.id)} disimpan sebagai ${keputusan}` })
      await muatData()
    } else {
      setPesan({ jenis: 'error', teks: hasil.pesan })
      if (hasil.status === 409 || hasil.status === 404) await muatData()
    }
  }

  return (
    <>
      <h1>Verifikasi Batch</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      {!daftar && pesan.jenis !== 'error' && <p>Memuat...</p>}
      {daftar && daftar.length === 0 && <KotakKosong teks="Tidak ada batch yang menunggu verifikasi" />}
      {daftar && daftar.map((batch) => <KartuBatch key={batch.id} batch={batch} onSelesai={setelahSimpan} />)}
    </>
  )
}

// Halaman H-07 Verifikasi Batch: kartu batch Menunggu verifikasi dengan foto, Valid/Tidak valid, catatan (FR-26).
// Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanVerifikasi() {
  return (
    <HalamanTerlindungi role="admin">
      <IsiVerifikasi />
    </HalamanTerlindungi>
  )
}
