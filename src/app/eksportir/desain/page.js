'use client'
// H-27 Katalog Desain: kartu desain dengan foto, harga per unit, bengkel dan status order (FR-23).
// ?bengkel=<id> dari Direktori menampilkan desain satu bengkel saja.
// Terhubung dengan:
//  - Alamat halaman: /eksportir/desain
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, KotakKosong.js, FotoTampil.js,
//      LabelStatus.js
//  - API yang dipanggil (src/app/api/): /api/desain
//  - Memakai: lib/api.js, lib/format.js
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import FotoTampil from '@/komponen/FotoTampil.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import { panggilApi } from '@/lib/api.js'
import { formatRupiah, kodeTampil } from '@/lib/format.js'

// Isi halaman Katalog Desain.
function IsiKatalog({ bengkelId }) {
  const [daftar, setDaftar] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    panggilApi('/api/desain').then((hasil) => {
      if (hasil.ok) setDaftar(hasil.data)
      else setPesanError(hasil.pesan)
    })
  }, [])

  const tampil = (daftar || []).filter((desain) => !bengkelId || String(desain.bengkel.id) === String(bengkelId))

  return (
    <>
      <h1>Katalog Desain</h1>
      {bengkelId && tampil[0] && (
        <p className="catatan">
          Desain dari {tampil[0].bengkel.nama} · <Link href="/eksportir/desain">Lihat semua desain</Link>
        </p>
      )}
      <Pesan jenis="error" teks={pesanError} />
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && tampil.length === 0 && <KotakKosong teks="Belum ada desain" />}
      <div className="daftar-kartu">
        {tampil.map((desain) => (
          <section key={desain.id} className="kotak">
            <FotoTampil src={desain.foto} alt={`Gambar desain ${desain.nama}`} />
            <h2>{desain.nama}</h2>
            <p className="catatan">
              {kodeTampil('DSN', desain.id)} · {desain.jenis_produk} · {desain.bengkel.nama}
            </p>
            <p>{desain.deskripsi}</p>
            <p>
              <strong>{formatRupiah(desain.harga_per_unit)}</strong> per unit ·{' '}
              <LabelStatus status={desain.bengkel.buka_order ? 'Open order' : 'Close order'} />
            </p>
            {desain.bengkel.buka_order ? (
              <Link href={`/eksportir/pesanan/baru?desain=${desain.id}`} className="tombol tombol-utama">
                Pesan Desain Ini
              </Link>
            ) : (
              <p className="catatan">Bengkel sedang tutup order</p>
            )}
          </section>
        ))}
      </div>
    </>
  )
}

// Halaman Katalog Desain. Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanKatalogDesain({ searchParams }) {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiKatalog bengkelId={searchParams?.bengkel} />
    </HalamanTerlindungi>
  )
}
