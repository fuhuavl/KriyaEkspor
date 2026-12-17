'use client'
// Memeriksa sesi dan role lewat /api/auth/saya sebelum menampilkan halaman (FR-03, Bagian 14.4).
// Terhubung dengan:
//  - Memakai: konteks/AppContext.js, lib/api.js, aturan/nilai.js, komponen/Layout.js,
//      komponen/Pesan.js
//  - API yang dipanggil: /api/auth/saya
//  - Dipakai oleh: app/admin/ (7 file), app/draf/ (1 file), app/eksportir/ (6 file), app/perajin/
//      (6 file)
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { berandaRole } from '@/aturan/nilai.js'
import Layout from './Layout.js'
import Pesan from './Pesan.js'

// role: satu role (teks) atau beberapa role (larik) yang boleh membuka halaman.
export default function HalamanTerlindungi({ role, children }) {
  const { pengguna, setPengguna } = useApp()
  const router = useRouter()
  const [boleh, setBoleh] = useState(false)
  const [pesanError, setPesanError] = useState('')
  const roleDiizinkan = Array.isArray(role) ? role.join(',') : role

  useEffect(() => {
    let masihTerpasang = true
    // Menanyakan ke server siapa yang login, lalu memutuskan halaman boleh ditampilkan atau pengguna dialihkan.
    async function periksaSesi() {
      const hasil = await panggilApi('/api/auth/saya')
      if (!masihTerpasang) return
      if (hasil.status === 401) {
        setPengguna(null)
        router.replace('/login')
        return
      }
      if (!hasil.ok) {
        setPesanError(hasil.pesan)
        return
      }
      setPengguna(hasil.data)
      if (!roleDiizinkan.split(',').includes(hasil.data.role)) {
        router.replace(berandaRole(hasil.data.role))
        return
      }
      setBoleh(true)
    }
    periksaSesi()
    return () => {
      masihTerpasang = false
    }
  }, [roleDiizinkan, router, setPengguna])

  if (pesanError) {
    return (
      <main className="layar-memuat">
        <Pesan jenis="error" teks={pesanError} />
      </main>
    )
  }
  // Layout hanya ditampilkan jika sesi sudah diperiksa dan data pengguna ada
  // (misalnya sesaat setelah Keluar, pengguna sudah kosong sebelum pindah ke Login).
  // Saat pindah halaman, pengguna sudah diketahui: sidebar dan latar tetap tampil supaya tidak berkedip putih.
  if (!pengguna) {
    return (
      <main className="layar-memuat">
        <p className="memuat">Memuat...</p>
      </main>
    )
  }
  if (!boleh) {
    return (
      <Layout>
        <p className="memuat">Memuat...</p>
      </Layout>
    )
  }
  return <Layout>{children}</Layout>
}
