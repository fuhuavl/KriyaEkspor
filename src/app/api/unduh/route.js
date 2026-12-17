// GET /api/unduh — berkas JSON semua tabel tanpa password_hash dan token_sesi (FR-31). Admin.
// Terhubung dengan:
//  - Alamat API: /api/unduh
//  - Logika dan database ada di: layanan/dashboard.js
//  - Memakai: lib/respon.js, lib/sesi.js
//  - Dipanggil dari halaman: app/admin/page.js
import { NextResponse } from 'next/server'
import { dataUnduh } from '@/layanan/dashboard.js'
import { gagal, galatServer } from '@/lib/respon.js'
import { wajibMasuk } from '@/lib/sesi.js'

export const dynamic = 'force-dynamic'

// Handler GET /api/unduh — berkas JSON semua tabel tanpa password_hash dan token_sesi (FR-31). Admin.
export async function GET(request) {
  try {
    const sesi = await wajibMasuk(request, ['admin'])
    if (!sesi.ok) return gagal(sesi.status, sesi.pesan)
    const hasil = await dataUnduh()
    return new NextResponse(JSON.stringify(hasil.data, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${hasil.namaBerkas}"`
      }
    })
  } catch (galat) {
    return galatServer(galat)
  }
}
