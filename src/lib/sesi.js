// Hash password, token sesi dan pemeriksaan sesi di API (asumsi A17). Hanya di server.
// Impor relatif dengan ekstensi karena berkas ini ikut dijalankan oleh prisma/seed.js.
// Terhubung dengan:
//  - Memakai: lib/prisma.js
//  - Dipakai oleh: app/api/ (22 file), layanan/ (1 file), lib/ (2 file)
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { prisma } from './prisma.js'

export const NAMA_COOKIE = 'kriyaekspor_sesi'

const PANJANG_HASH = 64

// Menghasilkan teks "garam:hash" dalam heksadesimal.
export function hashPassword(password) {
  const garam = randomBytes(16).toString('hex')
  const hash = scryptSync(password, garam, PANJANG_HASH).toString('hex')
  return `${garam}:${hash}`
}

// Memeriksa password terhadap hasil hashPassword.
export function cocokPassword(password, hashTersimpan) {
  const [garam, hash] = String(hashTersimpan || '').split(':')
  if (!garam || !hash) return false
  const hashAsli = Buffer.from(hash, 'hex')
  const hashBaru = scryptSync(String(password), garam, PANJANG_HASH)
  return hashAsli.length === hashBaru.length && timingSafeEqual(hashAsli, hashBaru)
}

// Token sesi acak untuk cookie dan kolom token_sesi.
export function buatToken() {
  return randomBytes(32).toString('hex')
}

// Data pengguna yang aman dikirim ke browser (tanpa password_hash dan token_sesi).
export function dataPengguna(pengguna) {
  const { password_hash, token_sesi, ...sisa } = pengguna
  return sisa
}

// Mengambil pengguna dari cookie dan memeriksa role.
// daftarRole kosong atau tidak diisi berarti semua role boleh.
export async function wajibMasuk(request, daftarRole = []) {
  const token = request.cookies.get(NAMA_COOKIE)?.value
  if (!token) {
    return { ok: false, status: 401, pesan: 'Silakan masuk terlebih dahulu' }
  }
  const pengguna = await prisma.pengguna.findUnique({ where: { token_sesi: token } })
  if (!pengguna) {
    return { ok: false, status: 401, pesan: 'Silakan masuk terlebih dahulu' }
  }
  if (daftarRole.length > 0 && !daftarRole.includes(pengguna.role)) {
    return { ok: false, status: 403, pesan: 'Anda tidak punya akses ke data ini' }
  }
  return { ok: true, pengguna: dataPengguna(pengguna) }
}

// Memasang cookie httpOnly berisi token sesi pada jawaban API.
export function pasangCookieSesi(respon, token) {
  respon.cookies.set(NAMA_COOKIE, token, { httpOnly: true, sameSite: 'lax', path: '/' })
  return respon
}

// Menghapus cookie sesi pada jawaban API.
export function hapusCookieSesi(respon) {
  respon.cookies.set(NAMA_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 })
  return respon
}
