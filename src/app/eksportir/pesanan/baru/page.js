'use client'
// H-23 Buat Pesanan (FR-19). Menerima ?desain=<id> dari Katalog Desain untuk mengisi desain,
// nama produk dan jenis produk (FR-23, Bagian 8.4 langkah 1).
import Link from 'next/link'
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import FormPesanan from '@/komponen/FormPesanan.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'

// Isi halaman H-23 Buat Pesanan (FR-19). Menerima ?desain=<id> dari Katalog Desain untuk mengisi desain, nama produk dan jenis produk (FR-23, Bagian 8.4 langkah 1).
function IsiBuatPesanan({ desainId }) {
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [idBaru, setIdBaru] = useState(null)
  const [desain, setDesain] = useState(null)
  const [siap, setSiap] = useState(!desainId)

  useEffect(() => {
    setDesain(null)
    if (!desainId) return setSiap(true)
    setSiap(false)
    panggilApi('/api/desain').then((hasil) => {
      const ketemu = hasil.ok ? hasil.data.find((isi) => String(isi.id) === String(desainId)) : null
      if (ketemu) setDesain(ketemu)
      else setPesan({ jenis: 'error', teks: hasil.ok ? 'Desain tidak ditemukan' : hasil.pesan })
      setSiap(true)
    })
  }, [desainId])

  // Membuat pesanan baru lewat API (POST); hasilnya dikembalikan agar form bisa menampilkan error.
  async function simpan(data) {
    const hasil = await panggilApi('/api/pesanan', { metode: 'POST', data })
    if (hasil.ok) {
      setIdBaru(hasil.data.id)
      setPesan({ jenis: 'sukses', teks: `Pesanan ${kodeTampil('PSN', hasil.data.id)} berhasil dibuat` })
    } else {
      setIdBaru(null)
      setPesan({ jenis: 'error', teks: hasil.pesan })
    }
    return hasil
  }

  const isiDesain = desain ? { desain_id: desain.id, nama_produk: desain.nama, jenis_produk: desain.jenis_produk } : undefined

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
      {desain && (
        <p className="catatan">
          Desain: {kodeTampil('DSN', desain.id)} {desain.nama} ({desain.bengkel.nama})
        </p>
      )}
      {siap ? (
        <FormPesanan key={desain ? desain.id : 'kosong'} isiDesain={isiDesain} labelTombol="Simpan Pesanan" onSimpan={simpan} />
      ) : (
        <p>Memuat...</p>
      )}
    </>
  )
}

// Halaman H-23 Buat Pesanan (FR-19). Menerima ?desain=<id> dari Katalog Desain untuk mengisi desain, nama produk dan jenis produk (FR-23, Bagian 8.4 langkah 1).
// Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanBuatPesanan({ searchParams }) {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiBuatPesanan desainId={searchParams?.desain} />
    </HalamanTerlindungi>
  )
}
