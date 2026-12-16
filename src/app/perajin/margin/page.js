'use client'
// H-21 Margin: rata-rata margin bengkel dan tabel margin per penugasan (FR-18, Bagian 8.13).
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import TabelGeser from '@/komponen/TabelGeser.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { panggilApi } from '@/lib/api.js'
import { formatPersen, formatRupiah, kodeTampil } from '@/lib/format.js'

const TARGET_MOV = 15

// Isi halaman H-21 Margin: rata-rata margin bengkel dan tabel margin per penugasan (FR-18, Bagian 8.13).
function IsiMargin() {
  const [data, setData] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    panggilApi('/api/margin').then((hasil) => {
      if (hasil.ok) setData(hasil.data)
      else setPesanError(hasil.pesan)
    })
  }, [])

  return (
    <>
      <h1>Margin</h1>
      <Pesan jenis="error" teks={pesanError} />
      {!data && !pesanError && <p>Memuat...</p>}
      {data && (
        <section className="kotak kotak-ringkas">
          <span className="catatan">Rata-rata margin bengkel</span>
          <span className="angka-besar">{formatPersen(data.rataRata)}</span>
          <span className="catatan">
            Target MOV: {formatPersen(TARGET_MOV)}
            {data.rataRata !== null && (data.rataRata >= TARGET_MOV ? ' · Tercapai' : ' · Belum tercapai')}
          </span>
        </section>
      )}
      <br />
      {data && data.baris.length === 0 && <KotakKosong teks="Belum ada penugasan" />}
      {data && data.baris.length > 0 && (
        <TabelGeser>
          <table>
            <thead>
              <tr>
                <th>Penugasan</th>
                <th>Produk</th>
                <th>Jumlah</th>
                <th>Pendapatan</th>
                <th>Biaya pokok</th>
                <th>Margin</th>
              </tr>
            </thead>
            <tbody>
              {data.baris.map((baris) => (
                <tr key={baris.penugasan_id}>
                  <td>{kodeTampil('PNG', baris.penugasan_id)}</td>
                  <td>{baris.nama_produk}</td>
                  <td>{baris.jumlah} unit</td>
                  <td>{formatRupiah(baris.pendapatan)}</td>
                  {baris.margin === null ? (
                    <td colSpan={2}>
                      Harga pokok belum diisi · <Link href={`/perajin/penugasan/${baris.penugasan_id}`}>Isi di detail penugasan</Link>
                    </td>
                  ) : (
                    <>
                      <td>{formatRupiah(baris.biaya_pokok)}</td>
                      <td>{formatPersen(baris.margin)}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </TabelGeser>
      )}
    </>
  )
}

// Halaman H-21 Margin: rata-rata margin bengkel dan tabel margin per penugasan (FR-18, Bagian 8.13).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanMargin() {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiMargin />
    </HalamanTerlindungi>
  )
}
