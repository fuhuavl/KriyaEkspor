'use client'
// H-23 Buat Pesanan (FR-19). Isian desain dari katalog (?desain=) ditambahkan di Tahap 4.
import Link from 'next/link'
import { useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import FormPesanan from '@/komponen/FormPesanan.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'

function IsiBuatPesanan() {
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [idBaru, setIdBaru] = useState(null)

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
      <FormPesanan labelTombol="Simpan Pesanan" onSimpan={simpan} />
    </>
  )
}

export default function HalamanBuatPesanan() {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiBuatPesanan />
    </HalamanTerlindungi>
  )
}
