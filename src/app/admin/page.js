'use client'
// H-03 Dashboard MOV: empat grafik indikator dan tombol Unduh Data JSON (FR-30, FR-31).
// Terhubung dengan:
//  - Alamat halaman: /admin
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, GrafikMov.js
//  - API yang dipanggil (src/app/api/): /api/dashboard, /api/unduh
//  - Memakai: konteks/AppContext.js, lib/api.js, lib/tanggal.js
import { useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import GrafikMov from '@/komponen/GrafikMov.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { hariIni } from '@/lib/tanggal.js'

// Isi halaman H-03 Dashboard MOV: empat grafik indikator dan tombol Unduh Data JSON (FR-30, FR-31).
function IsiDashboard() {
  const { offline } = useApp()
  const [daftar, setDaftar] = useState(null)
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangUnduh, setSedangUnduh] = useState(false)

  useEffect(() => {
    panggilApi('/api/dashboard').then((hasil) => {
      if (hasil.ok) setDaftar(hasil.data)
      else setPesan({ jenis: 'error', teks: hasil.pesan })
    })
  }, [])

  // Mengunduh berkas JSON dari /api/unduh tanpa meninggalkan halaman (Bagian 8.16).
  async function tekanUnduh() {
    setSedangUnduh(true)
    try {
      const respon = await fetch('/api/unduh', { credentials: 'same-origin', cache: 'no-store' })
      if (!respon.ok) {
        const isi = await respon.json().catch(() => ({}))
        setPesan({ jenis: 'error', teks: isi.pesan || 'Terjadi kesalahan di server. Coba lagi.' })
      } else {
        const alamat = URL.createObjectURL(await respon.blob())
        const tautan = document.createElement('a')
        tautan.href = alamat
        tautan.download = `kriyaekspor-data-${hariIni()}.json`
        document.body.appendChild(tautan)
        tautan.click()
        tautan.remove()
        URL.revokeObjectURL(alamat)
        setPesan({ jenis: 'sukses', teks: 'Data berhasil diunduh' })
      }
    } catch {
      setPesan({ jenis: 'error', teks: 'Tidak bisa terhubung ke server' })
    }
    setSedangUnduh(false)
  }

  return (
    <>
      <div className="baris-atas">
        <h1>Dashboard MOV</h1>
        <button type="button" className="tombol tombol-utama" onClick={tekanUnduh} disabled={offline || sedangUnduh}>
          Unduh Data JSON
        </button>
      </div>
      {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      {!daftar && pesan.jenis !== 'error' && <p>Memuat...</p>}
      {daftar && (
        <div className="daftar-kartu">
          {daftar.map((indikator) => (
            <GrafikMov key={indikator.kode} indikator={indikator} />
          ))}
        </div>
      )}
      <p className="catatan">Angka dihitung dari data prototipe; pengukuran MOV resmi dilakukan enam bulan setelah implementasi.</p>
    </>
  )
}

// Halaman H-03 Dashboard MOV: empat grafik indikator dan tombol Unduh Data JSON (FR-30, FR-31).
// Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanDashboard() {
  return (
    <HalamanTerlindungi role="admin">
      <IsiDashboard />
    </HalamanTerlindungi>
  )
}
