// Memeriksa sesi dan role sebelum menampilkan halaman (FR-03).
import { Navigate, Outlet } from 'react-router-dom'
import { useApp } from '../konteks/AppContext.jsx'
import { berandaRole } from '../logika/auth.js'
import Layout from './Layout.jsx'

// role: satu role (teks) atau beberapa role (larik) yang boleh membuka halaman.
export default function HalamanTerlindungi({ role }) {
  const { pengguna } = useApp()
  if (!pengguna) return <Navigate to="/login" replace />

  const daftarRole = Array.isArray(role) ? role : [role]
  if (!daftarRole.includes(pengguna.role)) {
    return <Navigate to={berandaRole(pengguna.role)} replace />
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}
