'use client'
// H-27 Katalog Desain: kartu desain tanpa gambar dan tombol Pesan Desain Ini (FR-23).
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'

// Isi halaman H-27 Katalog Desain: kartu desain tanpa gambar dan tombol Pesan Desain Ini (FR-23).
function IsiKatalog() {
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
      <h1>Katalog Desain</h1>
      <Pesan jenis="error" teks={pesanError} />
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && daftar.length === 0 && <KotakKosong teks="Belum ada desain" />}
      <div className="daftar-kartu">
        {(daftar || []).map((desain) => (
          <section key={desain.id} className="kotak">
            <div className="tempat-gambar">Gambar hanya dapat dilihat bengkel pemilik dan bengkel yang ditugaskan</div>
            <h2>{desain.nama}</h2>
            <p className="catatan">
              {kodeTampil('DSN', desain.id)} · {desain.jenis_produk} · {desain.bengkel.nama}
            </p>
            <p>{desain.deskripsi}</p>
            <Link href={`/eksportir/pesanan/baru?desain=${desain.id}`} className="tombol tombol-utama">
              Pesan Desain Ini
            </Link>
          </section>
        ))}
      </div>
    </>
  )
}

// Halaman H-27 Katalog Desain: kartu desain tanpa gambar dan tombol Pesan Desain Ini (FR-23).
// Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanKatalogDesain() {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiKatalog />
    </HalamanTerlindungi>
  )
}
