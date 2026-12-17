'use client'
// H-25 Ubah Pesanan: form yang sama dengan Buat Pesanan, hanya selama Menunggu konfirmasi perajin (FR-20).
// Terhubung dengan:
//  - Alamat halaman: /eksportir/pesanan/[id]/ubah
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, FormPesanan.js
//  - API yang dipanggil (src/app/api/): /api/pesanan/[id]
//  - Memakai: lib/api.js, lib/format.js
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import FormPesanan from '@/komponen/FormPesanan.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'

// Mengubah data pesanan dari server menjadi isian awal form (angka dijadikan teks).
function isianAwal(pesanan) {
  return {
    nama_produk: pesanan.nama_produk,
    spesifikasi: pesanan.spesifikasi,
    jumlah: String(pesanan.jumlah),
    tenggat: pesanan.tenggat,
    foto_referensi: pesanan.foto_referensi
  }
}

// Isi halaman H-25 Ubah Pesanan: form yang sama dengan Buat Pesanan, hanya selama Menunggu konfirmasi perajin (FR-20).
function IsiUbah({ id }) {
  const [pesanan, setPesanan] = useState(null)
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [versi, setVersi] = useState(0)

  // Mengambil data pesanan dari API untuk mengisi form ubah.
  const muatData = useCallback(async () => {
    const hasil = await panggilApi(`/api/pesanan/${id}`)
    if (hasil.ok) {
      setPesanan(hasil.data)
      setVersi((lama) => lama + 1)
    } else {
      setPesan({ jenis: 'error', teks: hasil.pesan })
    }
    return hasil
  }, [id])

  useEffect(() => {
    muatData()
  }, [muatData])

  // Menyimpan perubahan pesanan lewat API (PUT); hasilnya dikembalikan agar form bisa menampilkan error.
  async function simpan(data) {
    const hasil = await panggilApi(`/api/pesanan/${id}`, { metode: 'PUT', data })
    if (hasil.ok) {
      setPesan({ jenis: 'sukses', teks: 'Perubahan pesanan berhasil disimpan' })
      await muatData()
    } else {
      setPesan({ jenis: 'error', teks: hasil.pesan })
      if (hasil.status === 409) await muatData()
    }
    return hasil
  }

  const kembali = (
    <Link href={`/eksportir/pesanan/${id}`} className="tombol tombol-kedua">
      Kembali
    </Link>
  )

  if (!pesanan) {
    return (
      <>
        <Pesan jenis={pesan.jenis} teks={pesan.teks} />
        {pesan.teks ? kembali : <p>Memuat...</p>}
      </>
    )
  }

  return (
    <>
      <h1>Ubah Pesanan {kodeTampil('PSN', pesanan.id)}</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      {pesanan.bisa_diubah ? (
        <FormPesanan key={versi} awal={isianAwal(pesanan)} jenisProduk={pesanan.jenis_produk} labelTombol="Simpan Perubahan" onSimpan={simpan} />
      ) : (
        <p className="kotak">Spesifikasi terkunci karena pesanan sudah diterima perajin</p>
      )}
      {kembali}
    </>
  )
}

// Halaman H-25 Ubah Pesanan: form yang sama dengan Buat Pesanan, hanya selama Menunggu konfirmasi perajin (FR-20).
// Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanUbahPesanan({ params }) {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiUbah id={params.id} />
    </HalamanTerlindungi>
  )
}
