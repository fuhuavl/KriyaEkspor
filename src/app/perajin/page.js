'use client'
// H-12 Beranda Perajin: tiga kotak ringkas dan tombol besar menuju menu (FR-10).
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import { panggilApi } from '@/lib/api.js'
import { penugasanAktif } from '@/aturan/indikator.js'

const MENU_BESAR = [
  { ke: '/perajin/penugasan', label: 'Penugasan' },
  { ke: '/perajin/batch', label: 'Batch Bahan' },
  { ke: '/perajin/desain', label: 'Desain Saya' },
  { ke: '/perajin/margin', label: 'Margin' },
  { ke: '/perajin/profil', label: 'Profil Bengkel' }
]

// Isi halaman H-12 Beranda Perajin: tiga kotak ringkas dan tombol besar menuju menu (FR-10).
function IsiBeranda() {
  const [ringkas, setRingkas] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    Promise.all([panggilApi('/api/penugasan'), panggilApi('/api/batch'), panggilApi('/api/bengkel/saya')]).then(
      ([penugasan, batch, bengkel]) => {
        const gagal = [penugasan, batch, bengkel].find((hasil) => !hasil.ok)
        if (gagal) return setPesanError(gagal.pesan)
        setRingkas({
          nama: bengkel.data.nama,
          aktif: penugasan.data.filter(penugasanAktif).length,
          perluDilengkapi: batch.data.filter((isi) => ['Dokumen dalam proses', 'Tidak valid'].includes(isi.status)).length,
          sisa: bengkel.data.sisa_kapasitas
        })
      }
    )
  }, [])

  return (
    <>
      <h1>Beranda{ringkas ? ` ${ringkas.nama}` : ''}</h1>
      <Pesan jenis="error" teks={pesanError} />
      {!ringkas && !pesanError && <p>Memuat...</p>}
      {ringkas && (
        <div className="daftar-kartu">
          <Link href="/perajin/penugasan" className="kotak kotak-ringkas">
            <span className="angka-besar">{ringkas.aktif}</span>
            Penugasan aktif
          </Link>
          <Link href="/perajin/batch" className="kotak kotak-ringkas">
            <span className="angka-besar">{ringkas.perluDilengkapi}</span>
            Batch perlu dilengkapi
          </Link>
          <Link href="/perajin/profil" className="kotak kotak-ringkas">
            <span className="angka-besar">{ringkas.sisa} unit</span>
            Sisa kapasitas
          </Link>
        </div>
      )}
      <nav className="menu-besar" aria-label="Menu perajin">
        {MENU_BESAR.map((menu) => (
          <Link key={menu.ke} href={menu.ke} className="tombol tombol-kedua">
            {menu.label}
          </Link>
        ))}
      </nav>
    </>
  )
}

// Halaman H-12 Beranda Perajin: tiga kotak ringkas dan tombol besar menuju menu (FR-10).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanBerandaPerajin() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiBeranda />
    </HalamanTerlindungi>
  )
}
