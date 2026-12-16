'use client'
// H-16 Daftar Batch: tabel batch dan statusnya, tombol Catat Batch dan Lengkapi Dokumen (FR-15, FR-16).
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import TabelGeser from '@/komponen/TabelGeser.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'

// Isi halaman H-16 Daftar Batch: tabel batch dan statusnya, tombol Catat Batch dan Lengkapi Dokumen (FR-15, FR-16).
function IsiDaftarBatch() {
  const [daftar, setDaftar] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    panggilApi('/api/batch').then((hasil) => {
      if (hasil.ok) setDaftar(hasil.data)
      else setPesanError(hasil.pesan)
    })
  }, [])

  return (
    <>
      <div className="baris-atas">
        <h1>Batch Bahan</h1>
        <Link href="/perajin/batch/baru" className="tombol tombol-utama">
          Catat Batch
        </Link>
      </div>
      <Pesan jenis="error" teks={pesanError} />
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && daftar.length === 0 && <KotakKosong teks="Belum ada batch bahan" />}
      {daftar && daftar.length > 0 && (
        <TabelGeser>
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Jenis bahan</th>
                <th>Volume</th>
                <th>Pemasok</th>
                <th>Tanggal terima</th>
                <th>Status</th>
                <th>Catatan verifikasi</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((batch) => (
                <tr key={batch.id}>
                  <td>{kodeTampil('BCH', batch.id)}</td>
                  <td>{batch.jenis_bahan}</td>
                  <td>
                    {String(batch.volume).replace('.', ',')} {batch.satuan}
                  </td>
                  <td>{batch.pemasok.nama}</td>
                  <td>{formatTanggal(batch.tanggal_terima)}</td>
                  <td>
                    <LabelStatus status={batch.status} />
                  </td>
                  <td>{batch.catatan_verifikasi || '-'}</td>
                  <td>
                    {['Dokumen dalam proses', 'Tidak valid'].includes(batch.status) && (
                      <Link href={`/perajin/batch/${batch.id}/lengkapi`} className="tombol tombol-kedua">
                        Lengkapi Dokumen
                      </Link>
                    )}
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

// Halaman H-16 Daftar Batch: tabel batch dan statusnya, tombol Catat Batch dan Lengkapi Dokumen (FR-15, FR-16).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanDaftarBatch() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiDaftarBatch />
    </HalamanTerlindungi>
  )
}
