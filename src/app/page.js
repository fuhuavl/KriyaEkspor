'use client'
// Alamat "/": arahkan ke beranda role jika sudah masuk, selain itu ke /login.
// Terhubung dengan:
//  - Alamat halaman: /
//  - API yang dipanggil (src/app/api/): /api/auth/saya
//  - Memakai: lib/api.js, aturan/nilai.js
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { panggilApi } from '@/lib/api.js'
import { berandaRole } from '@/aturan/nilai.js'

// Halaman "/": cek login lalu arahkan ke beranda sesuai role, atau ke halaman Login.
export default function HalamanAwal() {
  const router = useRouter()

  useEffect(() => {
    panggilApi('/api/auth/saya').then((hasil) => {
      router.replace(hasil.ok ? berandaRole(hasil.data.role) : '/login')
    })
  }, [router])

  return (
    <main className="layar-memuat">
      <p className="memuat">Memuat...</p>
    </main>
  )
}
