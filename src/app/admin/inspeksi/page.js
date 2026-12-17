'use client'
// H-08 Daftar Inspeksi: tabel pesanan berstatus Selesai produksi beserta foto hasil perajin (FR-27).
// Terhubung dengan:
//  - Alamat halaman: /admin/inspeksi
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, TabelGeser.js, KotakKosong.js
//  - API yang dipanggil (src/app/api/): /api/inspeksi
//  - Memakai: lib/api.js, lib/format.js
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import TabelGeser from '@/komponen/TabelGeser.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'

// Isi halaman H-08 Daftar Inspeksi: tabel pesanan berstatus Selesai produksi beserta foto hasil perajin (FR-27).
function IsiDaftarInspeksi() {
  const [daftar, setDaftar] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    panggilApi('/api/inspeksi').then((hasil) => {
      if (hasil.ok) setDaftar(hasil.data)
      else setPesanError(hasil.pesan)
    })
  }, [])

  return (
    <>
      <h1>Inspeksi Mutu</h1>
      <Pesan jenis="error" teks={pesanError} />
      <p className="catatan">Penugasan berikut sudah selesai produksi dan menunggu inspeksi.</p>
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && daftar.length === 0 && <KotakKosong teks="Tidak ada pesanan yang menunggu inspeksi" />}
      {daftar && daftar.length > 0 && (
        <TabelGeser>
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Bengkel</th>
                <th>Produk</th>
                <th>Jumlah</th>
                <th>Foto hasil</th>
                <th>Inspeksi ke</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((penugasan) => (
                <tr key={penugasan.id}>
                  <td>{kodeTampil('PNG', penugasan.id)}</td>
                  <td>{penugasan.bengkel.nama}</td>
                  <td>
                    {kodeTampil('PSN', penugasan.pesanan_id)} {penugasan.pesanan.nama_produk}
                  </td>
                  <td>{penugasan.jumlah} unit</td>
                  <td>
                    {penugasan.foto_hasil ? (
                      <a href={penugasan.foto_hasil} target="_blank" rel="noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="foto-kecil" src={penugasan.foto_hasil} alt={`Foto hasil ${kodeTampil('PNG', penugasan.id)}`} />
                      </a>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td>{penugasan.inspeksi_ke}</td>
                  <td>
                    <Link href={`/admin/inspeksi/${penugasan.id}`} className="tombol tombol-utama">
                      Inspeksi
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabelGeser>
      )}
    </>
  )
}

// Halaman H-08 Daftar Inspeksi: tabel pesanan berstatus Selesai produksi beserta foto hasil perajin (FR-27).
// Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanDaftarInspeksi() {
  return (
    <HalamanTerlindungi role="admin">
      <IsiDaftarInspeksi />
    </HalamanTerlindungi>
  )
}
