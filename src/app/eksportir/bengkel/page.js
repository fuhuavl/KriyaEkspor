'use client'
// H-26 Direktori Bengkel: filter lokasi dan jenis produk, kartu bengkel (FR-22).
// Angka kapasitas pasti dan harga pokok tidak pernah ditampilkan (Bagian 8.12).
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import KotakKosong from '@/komponen/KotakKosong.js'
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

// Isi halaman H-26 Direktori Bengkel: filter lokasi dan jenis produk, kartu bengkel (FR-22). Angka kapasitas pasti dan harga pokok tidak pernah ditampilkan (Bagian 8.12).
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
            <dl className="data-ringkas">
              <dt>Kapasitas tersedia</dt>
              <dd>{bengkel.rentang_kapasitas}</dd>
              <dt>Lolos inspeksi pertama</dt>
              <dd>{formatPersen(bengkel.lolos_inspeksi_pertama)}</dd>
              <dt>Batch bukti asal valid</dt>
              <dd>{formatPersen(bengkel.batch_valid)}</dd>
            </dl>
          </section>
        ))}
      </div>
    </>
  )
}

// Halaman H-26 Direktori Bengkel: filter lokasi dan jenis produk, kartu bengkel (FR-22). Angka kapasitas pasti dan harga pokok tidak pernah ditampilkan (Bagian 8.12).
// Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanDirektori() {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiDirektori />
    </HalamanTerlindungi>
  )
}
