'use client'
// Kerangka halaman setelah login: sidebar kiri (menu sesuai role, status Online/Offline, Simulasi Offline,
// Draf, nama pengguna, Keluar) dan area isi di sebelah kanan (Bagian 8.3 langkah 2, Bagian 10.1 dan 10.3).
// Terhubung dengan:
//  - Memakai: konteks/AppContext.js, lib/api.js, aturan/nilai.js
//  - API yang dipanggil: /api/auth/keluar
//  - Dipakai oleh: komponen/HalamanTerlindungi.js
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { NAMA_ROLE } from '@/aturan/nilai.js'

const MENU = {
  admin: [
    { ke: '/admin', label: 'Dashboard', akhir: true },
    { ke: '/admin/pesanan', label: 'Pesanan' },
    { ke: '/admin/permintaan', label: 'Permintaan Bahan' },
    { ke: '/admin/inspeksi', label: 'Inspeksi' },
    { ke: '/admin/pemasok', label: 'Pemasok' }
  ],
  perajin: [
    { ke: '/perajin', label: 'Beranda', akhir: true },
    { ke: '/perajin/penugasan', label: 'Pesanan Masuk' },
    { ke: '/perajin/desain', label: 'Desain Saya' },
    { ke: '/perajin/profil', label: 'Profil Bengkel' }
  ],
  eksportir: [
    { ke: '/eksportir', label: 'Pesanan Saya', akhir: true },
    { ke: '/eksportir/desain', label: 'Katalog Desain' },
    { ke: '/eksportir/bengkel', label: 'Direktori Bengkel' }
  ]
}

// Menentukan apakah item menu sedang aktif berdasarkan alamat halaman saat ini.
function menuAktif(item, alamat) {
  return item.akhir ? alamat === item.ke : alamat === item.ke || alamat.startsWith(`${item.ke}/`)
}

// Kerangka halaman setelah login: menu atas (status online, simulasi offline, draf, keluar), menu navigasi sesuai role, dan isi halaman.
export default function Layout({ children }) {
  const { pengguna, setPengguna, offline, simulasiOffline, setSimulasiOffline, jumlahDraf } = useApp()
  const router = useRouter()
  const alamat = usePathname()
  const [sedangKeluar, setSedangKeluar] = useState(false)

  // Logout: panggil API keluar, pindah ke halaman Login, lalu kosongkan data pengguna.
  async function tekanKeluar() {
    setSedangKeluar(true)
    await panggilApi('/api/auth/keluar', { metode: 'POST' })
    router.replace('/login')
    setPengguna(null)
  }

  return (
    <div className="kerangka">
      <aside className="sisi">
        <div className="sisi-atas">
          <span className="sisi-sapa">Welcome to</span>
          <span className="nama-aplikasi">KriyaEkspor</span>
        </div>
        <nav className="sisi-menu" aria-label="Menu utama">
          {MENU[pengguna.role].map((item) => (
            <Link
              key={item.ke}
              href={item.ke}
              className={menuAktif(item, alamat) ? 'tautan-menu aktif' : 'tautan-menu'}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sisi-bawah">
          <div className="sisi-status">
            <span className={offline ? 'label label-abu' : 'label label-hijau'}>{offline ? 'Offline' : 'Online'}</span>
            {pengguna.role !== 'eksportir' && (
              <Link href="/draf" className="tautan-draf">
                Draf ({jumlahDraf})
              </Link>
            )}
          </div>
          <button
            type="button"
            className={simulasiOffline ? 'tombol tombol-kedua simulasi-aktif' : 'tombol tombol-kedua'}
            aria-pressed={simulasiOffline}
            onClick={() => setSimulasiOffline(!simulasiOffline)}
          >
            {simulasiOffline ? 'Matikan Simulasi Offline' : 'Simulasi Offline'}
          </button>
          <div className="sisi-pengguna">
            <strong>{pengguna.nama}</strong>
            <span>{NAMA_ROLE[pengguna.role]}</span>
          </div>
          <button type="button" className="tombol tombol-keluar" onClick={tekanKeluar} disabled={sedangKeluar}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            Keluar
          </button>
        </div>
      </aside>
      <main className="isi-halaman">{children}</main>
    </div>
  )
}
