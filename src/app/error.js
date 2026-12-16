'use client'
// Halaman error ramah agar tidak muncul layar putih (Bagian 14.4).
import { useEffect } from 'react'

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
