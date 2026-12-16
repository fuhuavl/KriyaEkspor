// Daftar rute, pembatasan role dan error boundary.
import { Component } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PenyediaApp, useApp } from './konteks/AppContext.jsx'
import { berandaRole } from './logika/auth.js'
import HalamanTerlindungi from './komponen/HalamanTerlindungi.jsx'
import Login from './halaman/Login.jsx'
import Dashboard from './halaman/admin/Dashboard.jsx'
import Beranda from './halaman/perajin/Beranda.jsx'
import PesananSaya from './halaman/eksportir/PesananSaya.jsx'

// Menampilkan pesan, bukan layar putih, jika terjadi error saat menampilkan halaman.
class BatasError extends Component {
  constructor(props) {
    super(props)
    this.state = { adaError: false }
  }

  static getDerivedStateFromError() {
    return { adaError: true }
  }

  render() {
    if (this.state.adaError) {
      return (
        <main className="isi-halaman">
          <div className="pesan pesan-error">Terjadi kesalahan. Muat ulang halaman.</div>
          <button type="button" className="tombol tombol-utama" onClick={() => window.location.reload()}>
            Muat Ulang
          </button>
        </main>
      )
    }
    return this.props.children
  }
}

// Alamat yang tidak dikenal: ke beranda role jika sudah masuk, selain itu ke Login.
function AlamatTidakDikenal() {
  const { pengguna } = useApp()
  return <Navigate to={pengguna ? berandaRole(pengguna.role) : '/login'} replace />
}

function DaftarRute() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/admin" element={<HalamanTerlindungi role="admin" />}>
        <Route index element={<Dashboard />} />
      </Route>

      <Route path="/perajin" element={<HalamanTerlindungi role="perajin" />}>
        <Route index element={<Beranda />} />
      </Route>

      <Route path="/eksportir" element={<HalamanTerlindungi role="eksportir" />}>
        <Route index element={<PesananSaya />} />
      </Route>

      <Route path="*" element={<AlamatTidakDikenal />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BatasError>
      <PenyediaApp>
        <BrowserRouter>
          <DaftarRute />
        </BrowserRouter>
      </PenyediaApp>
    </BatasError>
  )
}
