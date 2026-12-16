// Menu atas, menu navigasi sesuai role, dan area isi (Bagian 10.1 dan 10.3).
import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../konteks/AppContext.jsx'
import { keluar, namaRole } from '../logika/auth.js'

const MENU = {
  admin: [
    { ke: '/admin', label: 'Dashboard', akhir: true },
    { ke: '/admin/pesanan', label: 'Pesanan' },
    { ke: '/admin/verifikasi', label: 'Verifikasi Batch' },
    { ke: '/admin/inspeksi', label: 'Inspeksi' },
    { ke: '/admin/pengiriman', label: 'Pengiriman' },
    { ke: '/admin/pemasok', label: 'Pemasok' }
  ],
  perajin: [
    { ke: '/perajin', label: 'Beranda', akhir: true },
    { ke: '/perajin/penugasan', label: 'Penugasan' },
    { ke: '/perajin/batch', label: 'Batch Bahan' },
    { ke: '/perajin/desain', label: 'Desain Saya' },
    { ke: '/perajin/margin', label: 'Margin' },
    { ke: '/perajin/profil', label: 'Profil Bengkel' }
  ],
  eksportir: [
    { ke: '/eksportir', label: 'Pesanan Saya', akhir: true },
    { ke: '/eksportir/pesanan/baru', label: 'Buat Pesanan' },
    { ke: '/eksportir/bengkel', label: 'Direktori Bengkel' },
    { ke: '/eksportir/desain', label: 'Katalog Desain' }
  ]
}

export default function Layout({ children }) {
  const { pengguna, segarkan } = useApp()
  const navigasi = useNavigate()

  function tekanKeluar() {
    keluar()
    segarkan()
    navigasi('/login', { replace: true })
  }

  return (
    <div>
      <header className="menu-atas">
        <div className="menu-atas-isi">
          <span className="nama-aplikasi">KriyaEkspor</span>
          <span className="info-pengguna">
            {pengguna.nama} · {namaRole(pengguna.role)}
          </span>
          <button type="button" className="tombol tombol-kedua" onClick={tekanKeluar}>
            Keluar
          </button>
        </div>
      </header>
      <nav className="menu-navigasi">
        <div className="menu-navigasi-isi">
          {MENU[pengguna.role].map((item) => (
            <NavLink key={item.ke} to={item.ke} end={item.akhir} className="tautan-menu">
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
      <main className="isi-halaman">{children}</main>
    </div>
  )
}
