// Layanan login dan logout (FR-01, FR-02). Hanya di server, memakai Prisma.
// Mengembalikan { ok: true, data } atau { ok: false, status, pesan, errors }.
// Terhubung dengan:
//  - Dipanggil oleh API (src/app/api/): app/api/auth/keluar/route.js, app/api/auth/masuk/route.js
//  - Memakai: lib/prisma.js, lib/sesi.js, aturan/validasi.js
import { prisma } from '@/lib/prisma.js'
import { buatToken, cocokPassword, dataPengguna } from '@/lib/sesi.js'
import { validasiLogin, rapikan } from '@/aturan/validasi.js'

// Login: validasi isian, cek username dan password, lalu buat token sesi baru dan simpan di pengguna.
export async function masuk(data) {
  const isian = { username: rapikan(data?.username), password: rapikan(data?.password) }
  const errors = validasiLogin(isian)
  if (Object.keys(errors).length > 0) {
    return { ok: false, status: 400, pesan: Object.values(errors)[0], errors }
  }

  const pengguna = await prisma.pengguna.findUnique({ where: { username: isian.username } })
  if (!pengguna || !cocokPassword(isian.password, pengguna.password_hash)) {
    return { ok: false, status: 400, pesan: 'Username atau password salah', errors: {} }
  }

  const token = buatToken()
  const diperbarui = await prisma.pengguna.update({
    where: { id: pengguna.id },
    data: { token_sesi: token }
  })
  return { ok: true, data: { pengguna: dataPengguna(diperbarui), token } }
}

// Logout: menghapus token sesi pengguna di database.
export async function keluar(penggunaId) {
  await prisma.pengguna.update({ where: { id: penggunaId }, data: { token_sesi: null } })
  return { ok: true, data: null }
}
