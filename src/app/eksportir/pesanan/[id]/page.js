'use client'
// H-24 Detail Pesanan eksportir: data pesanan, tabel progres, tombol Ubah (FR-20, FR-21).
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import TabelProgres from '@/komponen/TabelProgres.js'
import { panggilApi } from '@/lib/api.js'
import { formatRupiah, kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'

// Isi halaman H-24 Detail Pesanan eksportir: data pesanan, tabel progres, tombol Ubah (FR-20, FR-21).
function IsiDetail({ id }) {
  const [pesanan, setPesanan] = useState(null)
  const [pesanError, setPesanError] = useState('')

  useEffect(() => {
    panggilApi(`/api/pesanan/${id}`).then((hasil) => {
      if (hasil.ok) setPesanan(hasil.data)
      else setPesanError(hasil.pesan)
    })
  }, [id])

  if (pesanError) {
    return (
      <>
        <Pesan jenis="error" teks={pesanError} />
        <Link href="/eksportir" className="tombol tombol-kedua">
          Kembali
        </Link>
      </>
    )
  }
  if (!pesanan) return <p>Memuat...</p>

  const bisaDiubah = pesanan.status === 'Menunggu pembagian'
  return (
    <>
      <div className="baris-atas">
        <h1>Pesanan {kodeTampil('PSN', pesanan.id)}</h1>
        <LabelStatus status={pesanan.status} />
      </div>
      <section className="kotak">
        <dl className="data-ringkas">
          <dt>Nama produk</dt>
          <dd>{pesanan.nama_produk}</dd>
          <dt>Jenis produk</dt>
          <dd>{pesanan.jenis_produk}</dd>
          <dt>Desain</dt>
          <dd>{pesanan.desain ? `${kodeTampil('DSN', pesanan.desain.id)} ${pesanan.desain.nama}` : '-'}</dd>
          <dt>Spesifikasi</dt>
          <dd>{pesanan.spesifikasi}</dd>
          <dt>Jumlah</dt>
          <dd>{pesanan.jumlah} unit</dd>
          <dt>Harga per unit</dt>
          <dd>{formatRupiah(pesanan.harga_per_unit)}</dd>
          <dt>Tanggal pesan</dt>
          <dd>{formatTanggal(pesanan.tanggal_pesan)}</dd>
          <dt>Tenggat kirim</dt>
          <dd>{formatTanggal(pesanan.tenggat)}</dd>
          <dt>Tanggal kirim</dt>
          <dd>{formatTanggal(pesanan.tanggal_kirim)}</dd>
          {pesanan.keterangan_kirim && <dt>Keterangan kirim</dt>}
          {pesanan.keterangan_kirim && <dd>{pesanan.keterangan_kirim}</dd>}
        </dl>
        <div className="baris-tombol">
          {bisaDiubah ? (
            <Link href={`/eksportir/pesanan/${pesanan.id}/ubah`} className="tombol tombol-utama">
              Ubah Pesanan
            </Link>
          ) : (
            <p className="catatan">Spesifikasi terkunci karena pesanan sudah dibagi ke bengkel</p>
          )}
        </div>
      </section>
      <section className="kotak">
        <h2>Progres per bengkel</h2>
        <TabelProgres progres={pesanan.progres} />
      </section>
      <Link href="/eksportir" className="tombol tombol-kedua">
        Kembali
      </Link>
    </>
  )
}

// Halaman H-24 Detail Pesanan eksportir: data pesanan, tabel progres, tombol Ubah (FR-20, FR-21).
// Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanDetailPesanan({ params }) {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiDetail id={params.id} />
    </HalamanTerlindungi>
  )
}
