'use client'
// Permintaan Bahan: admin melihat permintaan dari perajin dan meneruskannya ke pemasok yang sesuai.
// Pemasok bukan pengguna aplikasi; admin menghubungi pemasok di luar aplikasi lalu mencatatnya di sini.
// Terhubung dengan:
//  - Alamat halaman: /admin/permintaan
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, LabelStatus.js, KotakKosong.js
//  - API yang dipanggil (src/app/api/): /api/pemasok, /api/permintaan-bahan,
//      /api/permintaan-bahan/[id]
//  - Memakai: konteks/AppContext.js, lib/api.js, lib/format.js, lib/tanggal.js
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'

// Kartu satu permintaan; yang Menunggu admin punya form pilih pemasok.
function KartuPermintaan({ permintaan, daftarPemasok, offline, onTeruskan }) {
  const [pemasokId, setPemasokId] = useState('')
  const [catatan, setCatatan] = useState('')
  const [errors, setErrors] = useState({})
  const [sedangProses, setSedangProses] = useState(false)

  // Teruskan ke pemasok yang dipilih.
  async function teruskan() {
    if (!pemasokId) return setErrors({ pemasok_id: 'Pilih pemasok' })
    setSedangProses(true)
    const hasil = await onTeruskan(permintaan.id, { pemasok_id: pemasokId, catatan })
    setSedangProses(false)
    setErrors(hasil.ok ? {} : hasil.errors || {})
  }

  const { penugasan } = permintaan
  return (
    <section className="kotak">
      <div className="baris-atas">
        <h2>
          {permintaan.jenis_bahan} {String(permintaan.jumlah).replace('.', ',')} {permintaan.satuan}
        </h2>
        <LabelStatus status={permintaan.status} />
      </div>
      <dl className="data-ringkas">
        <dt>Bengkel</dt>
        <dd>
          {penugasan.bengkel.nama} ({penugasan.bengkel.lokasi})
        </dd>
        <dt>Untuk pesanan</dt>
        <dd>
          <Link href={`/admin/pesanan/${penugasan.pesanan_id}`}>
            {kodeTampil('PSN', penugasan.pesanan_id)} {penugasan.pesanan.nama_produk}
          </Link>
        </dd>
        <dt>Detail</dt>
        <dd>{permintaan.detail || '-'}</dd>
        <dt>Diminta</dt>
        <dd>{formatTanggal(permintaan.dibuat)}</dd>
        {permintaan.pemasok && <dt>Diteruskan ke</dt>}
        {permintaan.pemasok && <dd>{permintaan.pemasok.nama}</dd>}
        {permintaan.catatan_admin && <dt>Catatan</dt>}
        {permintaan.catatan_admin && <dd>{permintaan.catatan_admin}</dd>}
      </dl>
      {permintaan.status === 'Menunggu admin' && (
        <>
          <br />
          <div className="isian">
            <label htmlFor={`pemasok_${permintaan.id}`}>
              Pemasok tujuan <span className="wajib">*</span>
            </label>
            <select id={`pemasok_${permintaan.id}`} value={pemasokId} onChange={(event) => setPemasokId(event.target.value)}>
              <option value="">Pilih pemasok</option>
              {daftarPemasok.map((pemasok) => (
                <option key={pemasok.id} value={pemasok.id}>
                  {pemasok.nama} ({pemasok.lokasi})
                </option>
              ))}
            </select>
            {errors.pemasok_id && <p className="error-isian">{errors.pemasok_id}</p>}
          </div>
          <div className="isian">
            <label htmlFor={`catatan_${permintaan.id}`}>Catatan untuk perajin</label>
            <textarea id={`catatan_${permintaan.id}`} rows={2} value={catatan} onChange={(event) => setCatatan(event.target.value)} placeholder="Misalnya: kayu dikirim Kamis" />
            {errors.catatan && <p className="error-isian">{errors.catatan}</p>}
          </div>
          {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
          <button type="button" className="tombol tombol-utama" onClick={teruskan} disabled={sedangProses || offline}>
            Teruskan ke Pemasok
          </button>
        </>
      )}
    </section>
  )
}

// Isi halaman Permintaan Bahan.
function IsiPermintaan() {
  const { offline } = useApp()
  const [daftar, setDaftar] = useState(null)
  const [daftarPemasok, setDaftarPemasok] = useState([])
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })

  // Mengambil daftar permintaan dan daftar pemasok.
  const muatData = useCallback(async () => {
    const [permintaan, pemasok] = await Promise.all([panggilApi('/api/permintaan-bahan'), panggilApi('/api/pemasok')])
    if (!permintaan.ok) return setPesan({ jenis: 'error', teks: permintaan.pesan })
    setDaftar(permintaan.data)
    setDaftarPemasok(pemasok.ok ? pemasok.data : [])
  }, [])

  useEffect(() => {
    muatData()
  }, [muatData])

  // Kirim keputusan admin ke API lalu muat ulang daftar.
  async function teruskan(id, data) {
    const hasil = await panggilApi(`/api/permintaan-bahan/${id}`, { metode: 'PUT', data })
    setPesan({ jenis: hasil.ok ? 'sukses' : 'error', teks: hasil.ok ? 'Permintaan diteruskan ke pemasok' : hasil.pesan })
    if (hasil.ok || hasil.status === 409) await muatData()
    return hasil
  }

  return (
    <>
      <h1>Permintaan Bahan</h1>
      <p className="catatan">Perajin meminta bahan jika bahan untuk pesanan kurang. Hubungi pemasok yang sesuai, lalu catat di sini.</p>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      {!daftar && pesan.jenis !== 'error' && <p>Memuat...</p>}
      {daftar && daftar.length === 0 && <KotakKosong teks="Belum ada permintaan bahan" />}
      {(daftar || []).map((permintaan) => (
        <KartuPermintaan key={permintaan.id} permintaan={permintaan} daftarPemasok={daftarPemasok} offline={offline} onTeruskan={teruskan} />
      ))}
    </>
  )
}

// Halaman Permintaan Bahan. Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanPermintaan() {
  return (
    <HalamanTerlindungi role="admin">
      <IsiPermintaan />
    </HalamanTerlindungi>
  )
}
