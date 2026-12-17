'use client'
// H-23 Buat Pesanan (FR-19), langsung ke satu bengkel:
// ?desain=<id> dari Katalog Desain (harga dari desain), atau ?bengkel=<id> dari Direktori (pesanan custom,
// harga diisi perajin saat menerima). Bengkel yang tutup order tidak bisa dipesan.
// Terhubung dengan:
//  - Alamat halaman: /eksportir/pesanan/baru
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, FormPesanan.js, FotoTampil.js
//  - API yang dipanggil (src/app/api/): /api/bengkel, /api/desain, /api/pesanan
//  - Memakai: lib/api.js, lib/format.js
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import FormPesanan from '@/komponen/FormPesanan.js'
import FotoTampil from '@/komponen/FotoTampil.js'
import { panggilApi } from '@/lib/api.js'
import { formatRupiah, kodeTampil } from '@/lib/format.js'

// Isi halaman Buat Pesanan.
function IsiBuatPesanan({ desainId, bengkelId }) {
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [idBaru, setIdBaru] = useState(null)
  const [tujuan, setTujuan] = useState(null)
  const [siap, setSiap] = useState(false)

  useEffect(() => {
    setSiap(false)
    setTujuan(null)
    if (!desainId && !bengkelId) return setSiap(true)
    const alamat = desainId ? '/api/desain' : '/api/bengkel'
    panggilApi(alamat).then((hasil) => {
      if (!hasil.ok) setPesan({ jenis: 'error', teks: hasil.pesan })
      else if (desainId) {
        const desain = hasil.data.find((isi) => String(isi.id) === String(desainId))
        if (desain) setTujuan({ desain, bengkel: desain.bengkel, jenisProduk: desain.jenis_produk })
        else setPesan({ jenis: 'error', teks: 'Desain tidak ditemukan' })
      } else {
        const bengkel = hasil.data.find((isi) => String(isi.id) === String(bengkelId))
        if (bengkel) setTujuan({ desain: null, bengkel, jenisProduk: bengkel.jenis_produk })
        else setPesan({ jenis: 'error', teks: 'Bengkel tidak ditemukan' })
      }
      setSiap(true)
    })
  }, [desainId, bengkelId])

  // Membuat pesanan baru lewat API (POST); hasilnya dikembalikan agar form bisa menampilkan error.
  async function simpan(data) {
    const kirim = tujuan.desain ? { ...data, desain_id: tujuan.desain.id } : { ...data, bengkel_id: tujuan.bengkel.id }
    const hasil = await panggilApi('/api/pesanan', { metode: 'POST', data: kirim })
    if (hasil.ok) {
      setIdBaru(hasil.data.id)
      setPesan({ jenis: 'sukses', teks: `Pesanan ${kodeTampil('PSN', hasil.data.id)} terkirim ke ${tujuan.bengkel.nama}. Menunggu konfirmasi perajin.` })
    } else {
      setIdBaru(null)
      setPesan({ jenis: 'error', teks: hasil.pesan })
    }
    return hasil
  }

  if (!siap) return <p>Memuat...</p>

  return (
    <>
      <h1>Buat Pesanan</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      {idBaru && (
        <p>
          <Link href={`/eksportir/pesanan/${idBaru}`}>Lihat detail pesanan</Link> ·{' '}
          <Link href="/eksportir">Kembali ke Pesanan Saya</Link>
        </p>
      )}
      {!tujuan && !pesan.teks && (
        <section className="kotak">
          <p>Pilih dulu desain atau bengkel tujuan pesanan.</p>
          <div className="baris-tombol">
            <Link href="/eksportir/desain" className="tombol tombol-utama">
              Pilih dari Katalog Desain
            </Link>
            <Link href="/eksportir/bengkel" className="tombol tombol-kedua">
              Pesan custom dari Direktori Bengkel
            </Link>
          </div>
        </section>
      )}
      {tujuan && (
        <section className="kotak">
          <dl className="data-ringkas">
            <dt>Bengkel tujuan</dt>
            <dd>
              {tujuan.bengkel.nama}
              {tujuan.bengkel.lokasi ? ` (${tujuan.bengkel.lokasi})` : ''}
            </dd>
            <dt>Jenis pesanan</dt>
            <dd>{tujuan.desain ? `Dari katalog: ${kodeTampil('DSN', tujuan.desain.id)} ${tujuan.desain.nama}` : 'Pesanan custom'}</dd>
            <dt>Harga per unit</dt>
            <dd>{tujuan.desain ? formatRupiah(tujuan.desain.harga_per_unit) : 'Diisi perajin saat menerima pesanan'}</dd>
          </dl>
          {tujuan.desain && <FotoTampil src={tujuan.desain.foto} alt={`Gambar desain ${tujuan.desain.nama}`} />}
        </section>
      )}
      {tujuan && !tujuan.bengkel.buka_order && <Pesan jenis="error" teks="Bengkel ini sedang tutup order. Pilih bengkel lain." />}
      {tujuan && tujuan.bengkel.buka_order && (
        <FormPesanan
          key={tujuan.desain ? `d${tujuan.desain.id}` : `b${tujuan.bengkel.id}`}
          isiAwal={tujuan.desain ? { nama_produk: tujuan.desain.nama } : undefined}
          jenisProduk={tujuan.jenisProduk}
          labelTombol="Kirim Pesanan"
          onSimpan={simpan}
        />
      )}
    </>
  )
}

// Halaman Buat Pesanan. Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanBuatPesanan({ searchParams }) {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiBuatPesanan desainId={searchParams?.desain} bengkelId={searchParams?.bengkel} />
    </HalamanTerlindungi>
  )
}
