// Login, logout dan sesi (FR-01, FR-02, FR-07).
import {
  bacaDb,
  bacaSesi,
  simpanSesi,
  hapusSesi,
  resetDataDemo,
  ambilPesanPemulihan,
  hapusPesanPemulihan
} from '../lib/penyimpanan.js'
import { validasiLogin, rapikan } from './validasi.js'

const BERANDA = { admin: '/admin', perajin: '/perajin', eksportir: '/eksportir' }

const NAMA_ROLE = { admin: 'Admin Konsorsium', perajin: 'Perajin', eksportir: 'Eksportir' }

// Data pengguna tanpa kolom password, agar password tidak beredar di tampilan.
function tanpaPassword(pengguna) {
  const { password, ...sisa } = pengguna
  return sisa
}

export function masuk(username, password) {
  const errors = validasiLogin({ username, password })
  if (Object.keys(errors).length > 0) {
    return { ok: false, pesan: Object.values(errors)[0], errors }
  }
  const db = bacaDb()
  const pengguna = db.pengguna.find(
    (p) => p.username === rapikan(username) && p.password === rapikan(password)
  )
  if (!pengguna) {
    return { ok: false, pesan: 'Username atau password salah', errors: {} }
  }
  const hasil = simpanSesi(pengguna.id)
  if (!hasil.ok) return hasil
  hapusPesanPemulihan()
  return { ok: true, data: tanpaPassword(pengguna) }
}

export function keluar() {
  hapusSesi()
  return { ok: true, data: null }
}

// Pengguna yang sedang masuk, atau null. Sesi berisi id yang tidak ada akan dihapus.
export function penggunaAktif() {
  const db = bacaDb()
  const penggunaId = bacaSesi()
  if (!penggunaId) return null
  const pengguna = db.pengguna.find((p) => p.id === penggunaId)
  if (!pengguna) {
    hapusSesi()
    return null
  }
  return tanpaPassword(pengguna)
}

// --- Fungsi bantu untuk halaman Login dan navigasi ---

export function berandaRole(role) {
  return BERANDA[role] || '/login'
}

export function namaRole(role) {
  return NAMA_ROLE[role] || role
}

// Daftar akun demo untuk ditampilkan di halaman Login (tanpa password).
export function daftarAkunDemo() {
  return bacaDb().pengguna.map((p) => ({ username: p.username, nama: p.nama, role: p.role }))
}

// Mengembalikan seluruh data ke data awal, menghapus draf dan sesi (FR-07).
export function kembalikanDataAwal() {
  return resetDataDemo()
}

// Pesan jika data di browser rusak dan sudah dipulihkan (Bagian 14.4).
export function pesanPemulihanData() {
  return ambilPesanPemulihan()
}
