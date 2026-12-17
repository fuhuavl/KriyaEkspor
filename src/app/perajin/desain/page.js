'use client'
// H-19 Desain Saya: kartu desain milik bengkel dengan gambar (FR-17).
// Terhubung dengan:
//  - Alamat halaman: /perajin/desain
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, KotakKosong.js, FotoTampil.js
//  - API yang dipanggil (src/app/api/): /api/desain
//  - Memakai: lib/api.js, lib/format.js, lib/tanggal.js
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import FotoTampil from '@/komponen/FotoTampil.js'
import { panggilApi } from '@/lib/api.js'
import { formatRupiah, kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'

// Isi halaman H-19 Desain Saya: kartu desain milik bengkel dengan gambar (FR-17).
function IsiDesainSaya() {
  const [daftar, setDaftar] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    panggilApi('/api/desain').then((hasil) => {
      if (hasil.ok) setDaftar(hasil.data)
      else setPesanError(hasil.pesan)
    })
  }, [])

  return (
    <>
      <div className="baris-atas">
        <h1>Desain Saya</h1>
        <Link href="/perajin/desain/baru" className="tombol tombol-utama">
          Tambah Desain
        </Link>
      </div>
      <Pesan jenis="error" teks={pesanError} />
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && daftar.length === 0 && <KotakKosong teks="Belum ada desain" />}
      <div className="daftar-kartu">
        {(daftar || []).map((desain) => (
          <section key={desain.id} className="kotak">
            <FotoTampil src={desain.foto} alt={`Gambar desain ${desain.nama}`} />
            <h2>{desain.nama}</h2>
            <p className="catatan">
              {kodeTampil('DSN', desain.id)} · {desain.jenis_produk} · dibuat {formatTanggal(desain.dibuat)}
            </p>
            <p>{desain.deskripsi}</p>
            <p>
              <strong>{formatRupiah(desain.harga_per_unit)}</strong> per unit
            </p>
          </section>
        ))}
      </div>
    </>
  )
}

// Halaman H-19 Desain Saya: kartu desain milik bengkel dengan gambar (FR-17).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanDesainSaya() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiDesainSaya />
    </HalamanTerlindungi>
  )
}
