// Format jawaban API: { ok: true, data } atau { ok: false, pesan, errors } (Bagian 13.2).
// Hanya di server.
// Terhubung dengan:
//  - Memakai: lib/sesi.js
//  - Dipakai oleh: app/api/ (22 file)
import { NextResponse } from 'next/server'
import { hapusCookieSesi } from './sesi.js'

// Membuat jawaban API sukses: { ok: true, data } dengan status HTTP (default 200).
export function berhasil(data, status = 200) {
  return NextResponse.json({ ok: true, data }, { status })
}

// Jawaban gagal. Status 401 juga menghapus cookie sesi (Bagian 14.4).
export function gagal(status, pesan, errors = {}) {
  const respon = NextResponse.json({ ok: false, pesan, errors }, { status })
  if (status === 401) hapusCookieSesi(respon)
  return respon
}

// Error tak terduga: detail hanya dicetak di terminal server.
export function galatServer(galat) {
  console.error(galat)
  return gagal(500, 'Terjadi kesalahan di server. Coba lagi.')
}
