'use client'
// H-12 Beranda Perajin: status order, ringkasan pesanan masuk dan tombol besar menuju menu (FR-10).
// Terhubung dengan:
//  - Alamat halaman: /perajin
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, LabelStatus.js
//  - API yang dipanggil (src/app/api/): /api/bengkel/saya, /api/penugasan
//  - Memakai: lib/api.js, aturan/indikator.js
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import { panggilApi } from '@/lib/api.js'
import { penugasanAktif } from '@/aturan/indikator.js'

const MENU_BESAR = [
  { ke: '/perajin/penugasan', label: 'Pesanan Masuk' },
  { ke: '/perajin/desain', label: 'Desain Saya' },
  { ke: '/perajin/profil', label: 'Profil Bengkel' }
]

// Isi halaman Beranda Perajin.
function IsiBeranda() {
  const [ringkas, setRingkas] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    Promise.all([panggilApi('/api/penugasan'), panggilApi('/api/bengkel/saya')]).then(([penugasan, bengkel]) => {
      const gagal = [penugasan, bengkel].find((hasil) => !hasil.ok)
      if (gagal) return setPesanError(gagal.pesan)
      setRingkas({
        nama: bengkel.data.nama,
        bukaOrder: bengkel.data.buka_order,
        menunggu: penugasan.data.filter((isi) => isi.status === 'Menunggu konfirmasi').length,
        aktif: penugasan.data.filter((isi) => penugasanAktif(isi) && isi.status !== 'Menunggu konfirmasi').length,
        perbaikan: penugasan.data.filter((isi) => isi.status === 'Perlu perbaikan').length
      })
    })
  }, [])

  return (
    <>
      <h1>Beranda{ringkas ? ` ${ringkas.nama}` : ''}</h1>
      <Pesan jenis="error" teks={pesanError} />
      {!ringkas && !pesanError && <p>Memuat...</p>}
      {ringkas && (
        <>
          <p>
            Status bengkel: <LabelStatus status={ringkas.bukaOrder ? 'Open order' : 'Close order'} />{' '}
            <Link href="/perajin/profil">Ubah</Link>
          </p>
          <div className="daftar-kartu">
            <Link href="/perajin/penugasan" className="kotak kotak-ringkas">
              <span className="angka-besar">{ringkas.menunggu}</span>
              Pesanan baru menunggu konfirmasi
            </Link>
            <Link href="/perajin/penugasan" className="kotak kotak-ringkas">
              <span className="angka-besar">{ringkas.aktif}</span>
              Pesanan sedang berjalan
            </Link>
            <Link href="/perajin/penugasan" className="kotak kotak-ringkas">
              <span className="angka-besar">{ringkas.perbaikan}</span>
              Perlu perbaikan
            </Link>
          </div>
        </>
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

// Halaman Beranda Perajin. Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanBerandaPerajin() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiBeranda />
    </HalamanTerlindungi>
  )
}
