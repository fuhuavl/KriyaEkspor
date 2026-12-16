// H-01 Login: form masuk, tabel akun demo, tombol Reset Data Demo (FR-01, FR-07).
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../konteks/AppContext.jsx'
import {
  masuk,
  berandaRole,
  namaRole,
  daftarAkunDemo,
  kembalikanDataAwal,
  pesanPemulihanData
} from '../logika/auth.js'
import { validasiLogin } from '../logika/validasi.js'
import Pesan from '../komponen/Pesan.jsx'
import TabelGeser from '../komponen/TabelGeser.jsx'

export default function Login() {
  const { segarkan } = useApp()
  const navigasi = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [pesanError, setPesanError] = useState(pesanPemulihanData())
  const [pesanSukses, setPesanSukses] = useState('')
  const [akunDemo, setAkunDemo] = useState(() => daftarAkunDemo())
  const refUsername = useRef(null)
  const refPassword = useRef(null)

  function tekanMasuk(event) {
    event.preventDefault()
    setPesanSukses('')
    const errorIsian = validasiLogin({ username, password })
    setErrors(errorIsian)
    if (errorIsian.username) {
      refUsername.current.focus()
      return
    }
    if (errorIsian.password) {
      refPassword.current.focus()
      return
    }
    const hasil = masuk(username, password)
    if (!hasil.ok) {
      setErrors(hasil.errors || {})
      setPesanError(hasil.pesan)
      setPassword('')
      return
    }
    segarkan()
    navigasi(berandaRole(hasil.data.role), { replace: true })
  }

  function tekanReset() {
    if (!window.confirm('Semua data akan kembali seperti awal. Lanjutkan?')) return
    const hasil = kembalikanDataAwal()
    segarkan()
    setErrors({})
    if (!hasil.ok) {
      setPesanSukses('')
      setPesanError(hasil.pesan)
      return
    }
    setAkunDemo(daftarAkunDemo())
    setPesanError('')
    setPesanSukses('Data demo berhasil dikembalikan ke data awal')
  }

  return (
    <main className="isi-halaman halaman-login">
      <h1>KriyaEkspor</h1>
      <Pesan jenis="error" teks={pesanError} />
      <Pesan jenis="sukses" teks={pesanSukses} />

      <form className="kotak" onSubmit={tekanMasuk} noValidate>
        <h2>Masuk</h2>
        <div className="isian">
          <label htmlFor="username">
            Username <span className="wajib">*</span>
          </label>
          <input
            id="username"
            ref={refUsername}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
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
            autoComplete="current-password"
          />
          {errors.password && <p className="error-isian">{errors.password}</p>}
        </div>
        <button type="submit" className="tombol tombol-utama">
          Masuk
        </button>
      </form>

      <section className="kotak">
        <h2>Akun demo</h2>
        <p>Password semua akun: demo123</p>
        <TabelGeser>
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Nama</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {akunDemo.map((akun) => (
                <tr key={akun.username}>
                  <td>{akun.username}</td>
                  <td>{akun.nama}</td>
                  <td>{namaRole(akun.role)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabelGeser>
      </section>

      <section className="kotak">
        <h2>Reset Data Demo</h2>
        <p>Mengembalikan seluruh data ke data awal dan menghapus semua draf.</p>
        <button type="button" className="tombol tombol-kedua" onClick={tekanReset}>
          Reset Data Demo
        </button>
      </section>
    </main>
  )
}
