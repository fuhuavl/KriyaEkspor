'use client'
// H-14 Daftar Penugasan: aktif (tenggat paling dekat lebih dulu) dan Selesai (FR-10).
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

// Tabel daftar penugasan (kode, pesanan, produk, jumlah, tenggat, status) dengan tautan ke detail.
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

// Isi halaman H-14 Daftar Penugasan: aktif (tenggat paling dekat lebih dulu) dan Selesai (FR-10).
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
      <h1>Penugasan</h1>
      <Pesan jenis="error" teks={pesanError} />
      {!daftar && !pesanError && <p>Memuat...</p>}
      {daftar && (
        <>
          <section className="kotak">
            <h2>Aktif</h2>
            <TabelPenugasan daftar={daftar.filter(penugasanAktif)} teksKosong="Belum ada penugasan aktif" />
          </section>
          <section className="kotak">
            <h2>Selesai</h2>
            <TabelPenugasan
              daftar={daftar.filter((penugasan) => !penugasanAktif(penugasan))}
              teksKosong="Belum ada penugasan yang lolos inspeksi"
            />
          </section>
        </>
      )}
    </>
  )
}

// Halaman H-14 Daftar Penugasan: aktif (tenggat paling dekat lebih dulu) dan Selesai (FR-10).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanDaftarPenugasan() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiDaftar />
    </HalamanTerlindungi>
  )
}
