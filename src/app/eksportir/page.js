'use client'
// H-22 Pesanan Saya: tabel pesanan milik eksportir dengan status (FR-21).
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import TabelGeser from '@/komponen/TabelGeser.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { panggilApi } from '@/lib/api.js'
import { formatRupiah, kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'

// Isi halaman H-22 Pesanan Saya: tabel pesanan milik eksportir dengan status (FR-21).
function DaftarPesanan() {
  const [daftar, setDaftar] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    panggilApi('/api/pesanan').then((hasil) => {
      if (hasil.ok) setDaftar(hasil.data)
      else setPesanError(hasil.pesan)
    })
  }, [])

  return (
    <>
      <div className="baris-atas">
        <h1>Pesanan Saya</h1>
        <Link href="/eksportir/pesanan/baru" className="tombol tombol-utama">
          Buat Pesanan
        </Link>
      </div>
      <Pesan jenis="error" teks={pesanError} />
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && daftar.length === 0 && <KotakKosong teks="Belum ada pesanan" />}
      {daftar && daftar.length > 0 && (
        <TabelGeser>
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Produk</th>
                <th>Jumlah</th>
                <th>Harga per unit</th>
                <th>Tenggat</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((pesanan) => (
                <tr key={pesanan.id}>
                  <td>{kodeTampil('PSN', pesanan.id)}</td>
                  <td>{pesanan.nama_produk}</td>
                  <td>{pesanan.jumlah} unit</td>
                  <td>{formatRupiah(pesanan.harga_per_unit)}</td>
                  <td>{formatTanggal(pesanan.tenggat)}</td>
                  <td>
                    <LabelStatus status={pesanan.status} />
                  </td>
                  <td>
                    <Link href={`/eksportir/pesanan/${pesanan.id}`}>Detail</Link>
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

// Halaman H-22 Pesanan Saya: tabel pesanan milik eksportir dengan status (FR-21).
// Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanPesananSaya() {
  return (
    <HalamanTerlindungi role="eksportir">
      <DaftarPesanan />
    </HalamanTerlindungi>
  )
}
