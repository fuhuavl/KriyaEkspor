'use client'
// H-24 Detail Pesanan eksportir: data pesanan, tabel progres, tombol Ubah (FR-20, FR-21).
// Terhubung dengan:
//  - Alamat halaman: /eksportir/pesanan/[id]
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, LabelStatus.js, KotakProgres.js,
//      FotoTampil.js
//  - API yang dipanggil (src/app/api/): /api/pesanan/[id], /api/pesanan/[id]/diterima,
//      /api/pesanan/[id]/harga
//  - Memakai: lib/api.js, lib/format.js, lib/tanggal.js
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import KotakProgres from '@/komponen/KotakProgres.js'
import FotoTampil from '@/komponen/FotoTampil.js'
import { panggilApi } from '@/lib/api.js'
import { formatHarga, kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'

// Isi halaman H-24 Detail Pesanan eksportir: data pesanan, tabel progres, tombol Ubah (FR-20, FR-21).
function IsiDetail({ id }) {
  const [pesanan, setPesanan] = useState(null)
  const [pesanError, setPesanError] = useState('')
  const [pesanAksi, setPesanAksi] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  const muat = useCallback(async () => {
    const hasil = await panggilApi(`/api/pesanan/${id}`)
    if (hasil.ok) setPesanan(hasil.data)
    else setPesanError(hasil.pesan)
  }, [id])

  useEffect(() => {
    muat()
  }, [muat])

  // Eksportir menandai barang sudah diterima; pesanan lalu masuk Riwayat.
  async function barangDiterima() {
    if (!window.confirm('Tandai barang sudah diterima? Pesanan akan masuk Riwayat.')) return
    setSedangProses(true)
    const hasil = await panggilApi(`/api/pesanan/${id}/diterima`, { metode: 'PUT' })
    setSedangProses(false)
    setPesanAksi({ jenis: hasil.ok ? 'sukses' : 'error', teks: hasil.ok ? 'Barang diterima, pesanan masuk Riwayat' : hasil.pesan })
    if (hasil.ok || hasil.status === 409) await muat()
  }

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

  const bisaDiubah = pesanan.bisa_diubah

  // Eksportir menyetujui atau menolak harga yang diisi perajin.
  async function putusHarga(setuju) {
    const tanya = setuju ? 'Setujui harga ini? Perajin akan mulai mengerjakan pesanan.' : 'Tolak harga ini? Pesanan akan dibatalkan.'
    if (!window.confirm(tanya)) return
    setSedangProses(true)
    const hasil = await panggilApi(`/api/pesanan/${id}/harga`, { metode: 'PUT', data: { setuju } })
    setSedangProses(false)
    setPesanAksi({ jenis: hasil.ok ? 'sukses' : 'error', teks: hasil.ok ? (setuju ? 'Harga disetujui' : 'Harga ditolak, pesanan dibatalkan') : hasil.pesan })
    if (hasil.ok || hasil.status === 409) await muat()
  }
  return (
    <>
      <div className="baris-atas">
        <h1>Pesanan {kodeTampil('PSN', pesanan.id)}</h1>
        <LabelStatus status={pesanan.status} />
      </div>
      <Pesan jenis={pesanAksi.jenis} teks={pesanAksi.teks} />
      <section className="kotak">
        <dl className="data-ringkas">
          <dt>Nama produk</dt>
          <dd>{pesanan.nama_produk}</dd>
          <dt>Bengkel</dt>
          <dd>{pesanan.bengkel}</dd>
          <dt>Jenis produk</dt>
          <dd>{pesanan.jenis_produk}</dd>
          <dt>Desain</dt>
          <dd>{pesanan.desain ? `${kodeTampil('DSN', pesanan.desain.id)} ${pesanan.desain.nama}` : '-'}</dd>
          <dt>Spesifikasi</dt>
          <dd>{pesanan.spesifikasi}</dd>
          <dt>Jumlah</dt>
          <dd>{pesanan.jumlah} unit</dd>
          <dt>Harga per unit</dt>
          <dd>{formatHarga(pesanan.harga_per_unit)}</dd>
          <dt>Tanggal pesan</dt>
          <dd>{formatTanggal(pesanan.tanggal_pesan)}</dd>
          <dt>Tenggat kirim</dt>
          <dd>{formatTanggal(pesanan.tenggat)}</dd>
          <dt>Tanggal kirim</dt>
          <dd>{formatTanggal(pesanan.tanggal_kirim)}</dd>
          {pesanan.keterangan_kirim && <dt>Keterangan kirim</dt>}
          {pesanan.keterangan_kirim && <dd>{pesanan.keterangan_kirim}</dd>}
          {pesanan.tanggal_diterima && <dt>Tanggal diterima</dt>}
          {pesanan.tanggal_diterima && <dd>{formatTanggal(pesanan.tanggal_diterima)}</dd>}
        </dl>
        <div className="baris-foto">
          <FotoTampil src={pesanan.foto_referensi} alt={`Foto referensi ${pesanan.nama_produk}`} judul="Foto referensi dari eksportir" />
          <FotoTampil src={pesanan.desain?.foto} alt={`Gambar desain ${pesanan.desain?.nama}`} judul="Gambar desain" />
        </div>
        <div className="baris-tombol">
          {pesanan.status === 'Menunggu acc harga' && (
            <>
              <button type="button" className="tombol tombol-utama" disabled={sedangProses} onClick={() => putusHarga(true)}>
                Setujui Harga ({formatHarga(pesanan.harga_per_unit)} per unit)
              </button>
              <button type="button" className="tombol tombol-kedua" disabled={sedangProses} onClick={() => putusHarga(false)}>
                Tolak Harga
              </button>
            </>
          )}
          {pesanan.status === 'Dikirim' && (
            <button type="button" className="tombol tombol-utama" disabled={sedangProses} onClick={barangDiterima}>
              Barang Diterima
            </button>
          )}
          {bisaDiubah ? (
            <Link href={`/eksportir/pesanan/${pesanan.id}/ubah`} className="tombol tombol-utama">
              Ubah Pesanan
            </Link>
          ) : (
            <p className="catatan">Spesifikasi terkunci karena pesanan sudah diterima perajin</p>
          )}
        </div>
      </section>
      <section className="kotak">
        <h2>Progres di bengkel</h2>
        <KotakProgres progres={pesanan.progres} />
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
