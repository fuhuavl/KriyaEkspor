'use client'
// H-26 Direktori Bengkel: filter lokasi dan jenis produk, kartu bengkel dengan status open/close order (FR-22).
// Dari sini eksportir melihat desain bengkel atau membuat pesanan custom.
// Terhubung dengan:
//  - Alamat halaman: /eksportir/bengkel
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, KotakKosong.js, LabelStatus.js
//  - API yang dipanggil (src/app/api/): /api/bengkel
//  - Memakai: lib/api.js, lib/format.js, aturan/nilai.js
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import { panggilApi } from '@/lib/api.js'
import { formatPersen, kodeTampil } from '@/lib/format.js'
import { JENIS_PRODUK, LOKASI_BENGKEL } from '@/aturan/nilai.js'

// Kotak pilihan filter (lokasi atau jenis produk) dengan opsi "Semua".
function Saring({ nama, label, nilai, daftar, onChange }) {
  return (
    <div className="isian">
      <label htmlFor={nama}>{label}</label>
      <select id={nama} value={nilai} onChange={(event) => onChange(event.target.value)}>
        <option value="">Semua</option>
        {daftar.map((isi) => (
          <option key={isi} value={isi}>
            {isi}
          </option>
        ))}
      </select>
    </div>
  )
}

// Isi halaman H-26 Direktori Bengkel: filter lokasi dan jenis produk, kartu bengkel dengan status open/close order (FR-22).
function IsiDirektori() {
  const [daftar, setDaftar] = useState(null)
  const [pesanError, setPesanError] = useState('')
  const [lokasi, setLokasi] = useState('')
  const [jenis, setJenis] = useState('')

  useEffect(() => {
    panggilApi('/api/bengkel').then((hasil) => {
      if (hasil.ok) setDaftar(hasil.data)
      else setPesanError(hasil.pesan)
    })
  }, [])

  const tersaring = (daftar || []).filter(
    (bengkel) => (!lokasi || bengkel.lokasi === lokasi) && (!jenis || bengkel.jenis_produk === jenis)
  )

  return (
    <>
      <h1>Direktori Bengkel</h1>
      <Pesan jenis="error" teks={pesanError} />
      <div className="filter">
        <Saring nama="lokasi" label="Lokasi" nilai={lokasi} daftar={LOKASI_BENGKEL} onChange={setLokasi} />
        <Saring nama="jenis_produk" label="Jenis produk" nilai={jenis} daftar={JENIS_PRODUK} onChange={setJenis} />
      </div>
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && tersaring.length === 0 && <KotakKosong teks="Tidak ada bengkel yang cocok" />}
      <div className="daftar-kartu">
        {tersaring.map((bengkel) => (
          <section key={bengkel.id} className="kotak">
            <h2>{bengkel.nama}</h2>
            <p className="catatan">
              {kodeTampil('BKL', bengkel.id)} · {bengkel.lokasi} · {bengkel.jenis_produk}
            </p>
            <p>
              <LabelStatus status={bengkel.buka_order ? 'Open order' : 'Close order'} />
            </p>
            {bengkel.deskripsi && <p>{bengkel.deskripsi}</p>}
            <dl className="data-ringkas">
              <dt>Desain di katalog</dt>
              <dd>{bengkel.jumlah_desain}</dd>
              <dt>Lolos inspeksi pertama</dt>
              <dd>{formatPersen(bengkel.lolos_inspeksi_pertama)}</dd>
            </dl>
            <div className="baris-tombol">
              {bengkel.jumlah_desain > 0 && (
                <Link href={`/eksportir/desain?bengkel=${bengkel.id}`} className="tombol tombol-kedua">
                  Lihat Desain
                </Link>
              )}
              {bengkel.buka_order ? (
                <Link href={`/eksportir/pesanan/baru?bengkel=${bengkel.id}`} className="tombol tombol-utama">
                  Pesan Custom
                </Link>
              ) : (
                <p className="catatan">Sedang tutup order, belum bisa dipesan</p>
              )}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}

// Halaman H-26 Direktori Bengkel: filter lokasi dan jenis produk, kartu bengkel dengan status open/close order (FR-22).
// Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanDirektori() {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiDirektori />
    </HalamanTerlindungi>
  )
}
