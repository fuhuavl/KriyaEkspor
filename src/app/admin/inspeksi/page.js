'use client'
// H-08 Daftar Inspeksi: tabel penugasan berstatus Selesai produksi (FR-27).
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import TabelGeser from '@/komponen/TabelGeser.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'

// Isi halaman H-08 Daftar Inspeksi: tabel penugasan berstatus Selesai produksi (FR-27).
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
      {daftar && daftar.length === 0 && <KotakKosong teks="Tidak ada penugasan yang menunggu inspeksi" />}
      {daftar && daftar.length > 0 && (
        <TabelGeser>
          <table>
            <thead>
              <tr>
                <th>Penugasan</th>
                <th>Bengkel</th>
                <th>Produk</th>
                <th>Jumlah</th>
                <th>Batch</th>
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
                    {penugasan.batch ? (
                      <>
                        {kodeTampil('BCH', penugasan.batch.id)} {penugasan.batch.jenis_bahan}{' '}
                        <LabelStatus status={penugasan.batch.status} />
                      </>
                    ) : (
                      'Batch belum dipilih'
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

// Halaman H-08 Daftar Inspeksi: tabel penugasan berstatus Selesai produksi (FR-27).
// Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanDaftarInspeksi() {
  return (
    <HalamanTerlindungi role="admin">
      <IsiDaftarInspeksi />
    </HalamanTerlindungi>
  )
}
