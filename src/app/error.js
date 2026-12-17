'use client'
// Halaman error ramah agar tidak muncul layar putih (Bagian 14.4).
// Terhubung dengan:
//  - Berlaku untuk: semua halaman di src/app/ saat terjadi galat tak terduga
//  - Memakai: app/globals.css (kelas kotak dan tombol)
import { useEffect } from 'react'

// Halaman cadangan saat ada error tak terduga: mencatat error di console dan menyediakan tombol Muat Ulang.
export default function HalamanError({ error }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="isi-halaman">
      <div className="pesan pesan-error">Terjadi kesalahan. Muat ulang halaman.</div>
      <button type="button" className="tombol tombol-utama" onClick={() => window.location.reload()}>
        Muat Ulang
      </button>
    </main>
  )
}
