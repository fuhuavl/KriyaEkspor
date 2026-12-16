'use client'
// H-25 Ubah Pesanan: form yang sama dengan Buat Pesanan, hanya selama Menunggu pembagian (FR-20).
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
    jenis_produk: pesanan.jenis_produk,
    spesifikasi: pesanan.spesifikasi,
    jumlah: String(pesanan.jumlah),
    harga_per_unit: String(pesanan.harga_per_unit),
    tenggat: pesanan.tenggat
  }
}

// Isi halaman H-25 Ubah Pesanan: form yang sama dengan Buat Pesanan, hanya selama Menunggu pembagian (FR-20).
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
      {pesanan.status === 'Menunggu pembagian' ? (
        <FormPesanan key={versi} awal={isianAwal(pesanan)} labelTombol="Simpan Perubahan" onSimpan={simpan} />
      ) : (
        <p className="kotak">Spesifikasi terkunci karena pesanan sudah dibagi ke bengkel</p>
      )}
      {kembali}
    </>
  )
}

// Halaman H-25 Ubah Pesanan: form yang sama dengan Buat Pesanan, hanya selama Menunggu pembagian (FR-20).
// Dilindungi HalamanTerlindungi (hanya role eksportir).
export default function HalamanUbahPesanan({ params }) {
  return (
    <HalamanTerlindungi role="eksportir">
      <IsiUbah id={params.id} />
    </HalamanTerlindungi>
  )
}
