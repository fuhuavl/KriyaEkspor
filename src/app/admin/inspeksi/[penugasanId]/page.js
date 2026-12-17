'use client'
// H-09 Form Inspeksi: foto hasil perajin, checklist lima butir, catatan, hasil otomatis (FR-27).
// Saat offline, inspeksi disimpan sebagai draf (FR-05).
// Terhubung dengan:
//  - Alamat halaman: /admin/inspeksi/[penugasanId]
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, LabelStatus.js, FotoTampil.js
//  - API yang dipanggil (src/app/api/): /api/inspeksi
//  - Memakai: konteks/AppContext.js, lib/api.js, lib/draf.js, lib/format.js, aturan/validasi.js,
//      aturan/status.js, aturan/nilai.js
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import FotoTampil from '@/komponen/FotoTampil.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { simpanDraf } from '@/lib/draf.js'
import { kodeTampil } from '@/lib/format.js'
import { validasiInspeksi } from '@/aturan/validasi.js'
import { hasilChecklist } from '@/aturan/status.js'
import { BUTIR_INSPEKSI } from '@/aturan/nilai.js'

const KOSONG = { cek_ukuran: null, cek_kadar_air: null, cek_konstruksi: null, cek_finishing: null, cek_permukaan: null, catatan: '' }

// Tombol untuk kembali ke daftar inspeksi.
function TombolKembali() {
  return (
    <Link href="/admin/inspeksi" className="tombol tombol-kedua">
      Kembali ke Daftar Inspeksi
    </Link>
  )
}

// Isi halaman H-09 Form Inspeksi: foto hasil perajin, checklist lima butir, catatan, hasil otomatis (FR-27). Saat offline, inspeksi disimpan sebagai draf (FR-05).
function IsiFormInspeksi({ penugasanId }) {
  const { pengguna, offline, segarkanDraf } = useApp()
  const [penugasan, setPenugasan] = useState(null)
  const [sudahDimuat, setSudahDimuat] = useState(false)
  const [isian, setIsian] = useState(KOSONG)
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)
  const [tersimpan, setTersimpan] = useState(null)

  useEffect(() => {
    panggilApi('/api/inspeksi').then((hasil) => {
      if (!hasil.ok) setPesan({ jenis: 'error', teks: hasil.pesan })
      else setPenugasan(hasil.data.find((isi) => String(isi.id) === String(penugasanId)) || null)
      setSudahDimuat(true)
    })
  }, [penugasanId])

  if (!sudahDimuat) return <p>Memuat...</p>
  if (tersimpan) {
    return (
      <>
        <h1>Inspeksi {kodeTampil('PNG', tersimpan.penugasan_id)}</h1>
        <Pesan jenis="sukses" teks={`Inspeksi ke-${tersimpan.inspeksi_ke} tersimpan dengan hasil ${tersimpan.hasil}`} />
        <TombolKembali />
      </>
    )
  }
  if (!penugasan) {
    return (
      <>
        <Pesan jenis="error" teks={pesan.teks || 'Penugasan ini tidak sedang menunggu inspeksi'} />
        <TombolKembali />
      </>
    )
  }

  const semuaDipilih = BUTIR_INSPEKSI.every((butir) => typeof isian[butir.nama] === 'boolean')

  // Simpan inspeksi: validasi checklist; offline disimpan sebagai draf, online dikirim ke API dan hasil Lolos atau Tidak lolos ditampilkan.
  async function simpan(event) {
    event.preventDefault()
    const errorIsian = validasiInspeksi(isian)
    setErrors(errorIsian)
    if (Object.keys(errorIsian).length > 0) {
      const pertama = errorIsian.checklist ? `${BUTIR_INSPEKSI[0].nama}_sesuai` : 'catatan'
      return document.getElementById(pertama)?.focus()
    }
    if (offline) {
      const hasilDraf = simpanDraf(pengguna.id, 'inspeksi', { ...isian, penugasan_id: penugasan.id })
      if (!hasilDraf.ok) return setPesan({ jenis: 'error', teks: hasilDraf.pesan })
      setIsian(KOSONG)
      segarkanDraf()
      return setPesan({ jenis: 'sukses', teks: 'Tersimpan sebagai draf. Kirim saat sudah online.' })
    }
    setSedangProses(true)
    const hasil = await panggilApi('/api/inspeksi', { metode: 'POST', data: { ...isian, penugasan_id: penugasan.id } })
    setSedangProses(false)
    if (hasil.ok) return setTersimpan({ ...hasil.data, penugasan_id: penugasan.id })
    setErrors(hasil.errors || {})
    setPesan({ jenis: 'error', teks: hasil.pesan })
    if (hasil.status === 409) setPenugasan(null)
  }

  return (
    <>
      <h1>Inspeksi {kodeTampil('PNG', penugasan.id)}</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      <section className="kotak">
        <dl className="data-ringkas">
          <dt>Bengkel</dt>
          <dd>{penugasan.bengkel.nama}</dd>
          <dt>Produk</dt>
          <dd>
            {kodeTampil('PSN', penugasan.pesanan_id)} {penugasan.pesanan.nama_produk}
          </dd>
          <dt>Spesifikasi</dt>
          <dd>{penugasan.pesanan.spesifikasi}</dd>
          <dt>Jumlah</dt>
          <dd>{penugasan.jumlah} unit</dd>
          {penugasan.catatan && <dt>Catatan perajin</dt>}
          {penugasan.catatan && <dd>{penugasan.catatan}</dd>}
          <dt>Inspeksi ke</dt>
          <dd>{penugasan.inspeksi_ke}</dd>
        </dl>
        <FotoTampil src={penugasan.foto_hasil} alt="Foto hasil dari perajin" judul="Foto hasil dari perajin" />
      </section>
      <form className="kotak" onSubmit={simpan} noValidate>
        <h2>
          Checklist <span className="wajib">*</span>
        </h2>
        {BUTIR_INSPEKSI.map((butir) => (
          <div key={butir.nama} className="butir-checklist">
            <strong>{butir.label}</strong>
            <div className="pilihan-radio">
              {[
                { nilai: true, teks: 'Sesuai', akhiran: 'sesuai' },
                { nilai: false, teks: 'Tidak sesuai', akhiran: 'tidak' }
              ].map((pilihan) => (
                <label key={pilihan.akhiran}>
                  <input
                    id={`${butir.nama}_${pilihan.akhiran}`}
                    type="radio"
                    name={butir.nama}
                    checked={isian[butir.nama] === pilihan.nilai}
                    onChange={() => setIsian({ ...isian, [butir.nama]: pilihan.nilai })}
                  />
                  {pilihan.teks}
                </label>
              ))}
            </div>
          </div>
        ))}
        {errors.checklist && <p className="error-isian">{errors.checklist}</p>}
        <br />
        <div className="isian">
          <label htmlFor="catatan">Catatan</label>
          <textarea id="catatan" rows={3} value={isian.catatan} onChange={(event) => setIsian({ ...isian, catatan: event.target.value })} />
          {errors.catatan && <p className="error-isian">{errors.catatan}</p>}
        </div>
        <p className="catatan">Catatan wajib jika ada butir Tidak sesuai, agar perajin tahu apa yang harus diperbaiki.</p>
        <p className="hasil-otomatis">
          Hasil: {semuaDipilih ? <LabelStatus status={hasilChecklist(isian)} /> : 'Pilih semua butir checklist'}
        </p>
        <div className="baris-tombol">
          <button type="submit" className="tombol tombol-utama" disabled={sedangProses}>
            {offline ? 'Simpan sebagai Draf' : 'Simpan Inspeksi'}
          </button>
          <TombolKembali />
        </div>
      </form>
    </>
  )
}

// Halaman H-09 Form Inspeksi: foto hasil perajin, checklist lima butir, catatan, hasil otomatis (FR-27). Saat offline, inspeksi disimpan sebagai draf (FR-05).
// Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanFormInspeksi({ params }) {
  return (
    <HalamanTerlindungi role="admin">
      <IsiFormInspeksi penugasanId={params.penugasanId} />
    </HalamanTerlindungi>
  )
}
