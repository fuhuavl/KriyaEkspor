'use client'
// H-01 Login: form masuk dan tombol Reset Data Demo (FR-01, FR-07).
// Terhubung dengan:
//  - Alamat halaman: /login
//  - Komponen (src/komponen/): Pesan.js
//  - API yang dipanggil (src/app/api/): /api/auth/masuk, /api/reset
//  - Memakai: konteks/AppContext.js, lib/api.js, lib/draf.js, aturan/validasi.js, aturan/nilai.js
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { hapusSemuaDraf } from '@/lib/draf.js'
import { validasiLogin } from '@/aturan/validasi.js'
import { berandaRole } from '@/aturan/nilai.js'
import Pesan from '@/komponen/Pesan.js'

// Halaman H-01 Login: form masuk dan tombol Reset Data Demo (FR-01, FR-07). Tanpa HalamanTerlindungi karena bisa dibuka tanpa login.
export default function HalamanLogin() {
  const { setPengguna } = useApp()
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [pesanError, setPesanError] = useState('')
  const [pesanSukses, setPesanSukses] = useState('')
  const [sedangProses, setSedangProses] = useState(false)
  const refUsername = useRef(null)
  const refPassword = useRef(null)

  // Saat tombol Masuk ditekan: validasi isian, panggil API login, lalu pindah ke beranda sesuai role.
  async function tekanMasuk(event) {
    event.preventDefault()
    setPesanSukses('')
    setPesanError('')
    const errorIsian = validasiLogin({ username, password })
    setErrors(errorIsian)
    if (errorIsian.username) return refUsername.current.focus()
    if (errorIsian.password) return refPassword.current.focus()

    setSedangProses(true)
    const hasil = await panggilApi('/api/auth/masuk', { metode: 'POST', data: { username, password } })
    setSedangProses(false)
    if (!hasil.ok) {
      setErrors(hasil.errors)
      if (Object.keys(hasil.errors).length === 0) {
        setPesanError(hasil.pesan)
        setPassword('')
      }
      return
    }
    setPengguna(hasil.data)
    router.replace(berandaRole(hasil.data.role))
  }

  // Reset Data Demo: setelah konfirmasi, kembalikan database ke data awal dan hapus draf offline di browser.
  async function tekanReset() {
    if (!window.confirm('Semua data akan kembali seperti awal. Lanjutkan?')) return
    setSedangProses(true)
    const hasil = await panggilApi('/api/reset', { metode: 'POST' })
    setSedangProses(false)
    setErrors({})
    if (!hasil.ok) {
      setPesanSukses('')
      setPesanError(hasil.pesan)
      return
    }
    hapusSemuaDraf()
    setPengguna(null)
    setPesanError('')
    setPesanSukses('Data demo berhasil dikembalikan ke data awal')
  }

  return (
    <main className="login-halaman">
      <div className="login-isi">
        <form className="kotak login-utama" onSubmit={tekanMasuk} noValidate>
          <h1 className="login-judul">Welcome to KriyaEkspor!</h1>
          <h2 className="login-sub">Login</h2>
          <Pesan jenis="error" teks={pesanError} />
          <Pesan jenis="sukses" teks={pesanSukses} />
          <div className="isian">
            <label htmlFor="username">
              Username <span className="wajib">*</span>
            </label>
            <input
              id="username"
              ref={refUsername}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ketik username"
              autoComplete="username"
            />
            {errors.username && <p className="error-isian">{errors.username}</p>}
          </div>
          <div className="isian">
            <label htmlFor="password">
              Password <span className="wajib">*</span>
            </label>
            <input
              id="password"
              type="password"
              ref={refPassword}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ketik password"
              autoComplete="current-password"
            />
            {errors.password && <p className="error-isian">{errors.password}</p>}
          </div>
          <button type="submit" className="tombol tombol-utama tombol-login" disabled={sedangProses}>
            Masuk
          </button>
        </form>

        <section className="kotak">
          <h2>Reset Data Demo</h2>
          <p className="catatan">Mengembalikan seluruh data ke data awal dan menghapus semua draf.</p>
          <button type="button" className="tombol tombol-kedua" onClick={tekanReset} disabled={sedangProses}>
            Reset Data Demo
          </button>
        </section>
      </div>
    </main>
  )
}
