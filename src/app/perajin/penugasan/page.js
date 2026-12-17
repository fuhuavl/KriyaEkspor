'use client'
// H-14 Pesanan Masuk: menunggu konfirmasi, sedang berjalan, serta selesai dan ditolak (FR-10).
// Terhubung dengan:
//  - Alamat halaman: /perajin/penugasan
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, LabelStatus.js, TabelGeser.js,
//      KotakKosong.js
//  - API yang dipanggil (src/app/api/): /api/penugasan
//  - Memakai: lib/api.js, lib/format.js, lib/tanggal.js, aturan/indikator.js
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
import { penugasanAktif } from '@/aturan/indikator.js'

// Tabel pesanan masuk (kode, pesanan, produk, eksportir, jumlah, tenggat, status) dengan tautan ke detail.
function TabelPenugasan({ daftar, teksKosong }) {
  if (daftar.length === 0) return <KotakKosong teks={teksKosong} />
  return (
    <TabelGeser>
      <table>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Pesanan</th>
            <th>Produk</th>
            <th>Eksportir</th>
            <th>Jumlah</th>
            <th>Tenggat</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {daftar.map((penugasan) => (
            <tr key={penugasan.id}>
              <td>{kodeTampil('PNG', penugasan.id)}</td>
              <td>{kodeTampil('PSN', penugasan.pesanan_id)}</td>
              <td>{penugasan.nama_produk}</td>
              <td>{penugasan.eksportir}</td>
              <td>{penugasan.jumlah} unit</td>
              <td>{formatTanggal(penugasan.tenggat)}</td>
              <td>
                <LabelStatus status={penugasan.status} />
              </td>
              <td>
                <Link href={`/perajin/penugasan/${penugasan.id}`}>Buka</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </TabelGeser>
  )
}

// Isi halaman H-14 Pesanan Masuk.
function IsiDaftar() {
  const [daftar, setDaftar] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    panggilApi('/api/penugasan').then((hasil) => {
      if (hasil.ok) setDaftar(hasil.data)
      else setPesanError(hasil.pesan)
    })
  }, [])

  return (
    <>
      <h1>Pesanan Masuk</h1>
      <Pesan jenis="error" teks={pesanError} />
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && (
        <>
          <section className="kotak">
            <h2>Menunggu konfirmasi</h2>
            <TabelPenugasan daftar={daftar.filter((isi) => isi.status === 'Menunggu konfirmasi')} teksKosong="Tidak ada pesanan baru" />
          </section>
          <section className="kotak">
            <h2>Sedang berjalan</h2>
            <TabelPenugasan
              daftar={daftar.filter((isi) => isi.status !== 'Menunggu konfirmasi' && (penugasanAktif(isi) || (isi.status === 'Lolos inspeksi' && !isi.tanggal_kirim)))}
              teksKosong="Tidak ada pesanan yang sedang berjalan"
            />
          </section>
          <section className="kotak">
            <h2>Sudah dikirim, ditolak atau dibatalkan</h2>
            <TabelPenugasan
              daftar={daftar.filter((isi) => ['Ditolak', 'Dibatalkan'].includes(isi.status) || (isi.status === 'Lolos inspeksi' && isi.tanggal_kirim))}
              teksKosong="Belum ada pesanan yang dikirim, ditolak atau dibatalkan"
            />
          </section>
        </>
      )}
    </>
  )
}

// Halaman H-14 Pesanan Masuk.
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanDaftarPenugasan() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiDaftar />
    </HalamanTerlindungi>
  )
}
