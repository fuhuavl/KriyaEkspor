'use client'
// H-04 Daftar Pesanan admin: filter status dan tabel semua pesanan (FR-24).
// Terhubung dengan:
//  - Alamat halaman: /admin/pesanan
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, LabelStatus.js, TabelGeser.js,
//      KotakKosong.js
//  - API yang dipanggil (src/app/api/): /api/pesanan
//  - Memakai: lib/api.js, lib/format.js, lib/tanggal.js, aturan/nilai.js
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
import { STATUS_PESANAN } from '@/aturan/nilai.js'

// Isi halaman H-04 Daftar Pesanan admin: filter status dan tabel semua pesanan (FR-24).
function IsiDaftar() {
  const [status, setStatus] = useState('')
  const [daftar, setDaftar] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    setDaftar(null)
    const alamat = status ? `/api/pesanan?status=${encodeURIComponent(status)}` : '/api/pesanan'
    panggilApi(alamat).then((hasil) => {
      if (hasil.ok) {
        setPesanError('')
        setDaftar(hasil.data)
      } else {
        setPesanError(hasil.pesan)
      }
    })
  }, [status])

  return (
    <>
      <h1>Daftar Pesanan</h1>
      <Pesan jenis="error" teks={pesanError} />
      <div className="filter">
        <div className="isian">
          <label htmlFor="status">Status pesanan</label>
          <select id="status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Semua</option>
            {STATUS_PESANAN.map((isi) => (
              <option key={isi} value={isi}>
                {isi}
              </option>
            ))}
          </select>
        </div>
      </div>
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && daftar.length === 0 && <KotakKosong teks="Tidak ada pesanan dengan status ini" />}
      {daftar && daftar.length > 0 && (
        <TabelGeser>
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Eksportir</th>
                <th>Produk</th>
                <th>Bengkel</th>
                <th>Jumlah</th>
                <th>Tanggal pesan</th>
                <th>Tenggat</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((pesanan) => (
                <tr key={pesanan.id}>
                  <td>{kodeTampil('PSN', pesanan.id)}</td>
                  <td>{pesanan.eksportir}</td>
                  <td>{pesanan.nama_produk}</td>
                  <td>{pesanan.bengkel}</td>
                  <td>{pesanan.jumlah} unit</td>
                  <td>{formatTanggal(pesanan.tanggal_pesan)}</td>
                  <td>{formatTanggal(pesanan.tenggat)}</td>
                  <td>
                    <LabelStatus status={pesanan.status} />
                  </td>
                  <td>
                    <Link href={`/admin/pesanan/${pesanan.id}`}>Detail</Link>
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

// Halaman H-04 Daftar Pesanan admin: filter status dan tabel semua pesanan (FR-24).
// Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanDaftarPesanan() {
  return (
    <HalamanTerlindungi role="admin">
      <IsiDaftar />
    </HalamanTerlindungi>
  )
}
