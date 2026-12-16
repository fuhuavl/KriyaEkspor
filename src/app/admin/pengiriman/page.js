'use client'
// H-10 Pengiriman: kartu pesanan dengan status per bengkel dan form Catat Pengiriman (FR-28).
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import TabelProgres from '@/komponen/TabelProgres.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'
import { formatTanggal, hariIni } from '@/lib/tanggal.js'
import { cekPengiriman } from '@/aturan/status.js'
import { validasiPengiriman } from '@/aturan/validasi.js'

// Kartu satu pesanan: status tiap bengkel dan form Catat Pengiriman (aktif hanya jika pesanan Siap dikirim).
function KartuPesanan({ pesanan, onSelesai }) {
  const { offline } = useApp()
  const [isian, setIsian] = useState({ tanggal_kirim: hariIni(), keterangan_kirim: '' })
  const [errors, setErrors] = useState({})
  const [sedangProses, setSedangProses] = useState(false)
  const awalan = `pesanan_${pesanan.id}`
  const siap = pesanan.status === 'Siap dikirim'

  // Catat pengiriman: validasi tanggal dan keterangan, lalu kirim ke API.
  async function simpan(event) {
    event.preventDefault()
    const errorIsian = {
      ...cekPengiriman(pesanan.status, isian.tanggal_kirim, pesanan.tanggal_pesan, hariIni()),
      ...validasiPengiriman(isian, pesanan.tanggal_pesan, hariIni())
    }
    delete errorIsian.pesanan
    setErrors(errorIsian)
    if (Object.keys(errorIsian).length > 0) {
      const pertama = errorIsian.tanggal_kirim ? 'tanggal_kirim' : 'keterangan_kirim'
      return document.getElementById(`${awalan}_${pertama}`)?.focus()
    }
    setSedangProses(true)
    const hasil = await panggilApi(`/api/pesanan/${pesanan.id}/pengiriman`, { metode: 'POST', data: isian })
    setSedangProses(false)
    if (!hasil.ok) setErrors(hasil.errors || {})
    onSelesai(hasil, pesanan)
  }

  return (
    <section className="kotak">
      <div className="baris-atas">
        <h2>
          {kodeTampil('PSN', pesanan.id)} {pesanan.nama_produk}
        </h2>
        <LabelStatus status={pesanan.status} />
      </div>
      <p className="catatan">
        {pesanan.eksportir} · {pesanan.jumlah} unit · dipesan {formatTanggal(pesanan.tanggal_pesan)} · tenggat{' '}
        {formatTanggal(pesanan.tenggat)}
      </p>
      <p className="ringkasan-total">
        {pesanan.jumlah_lolos} dari {pesanan.jumlah_bengkel} bengkel lolos inspeksi
      </p>
      <TabelProgres progres={pesanan.progres} />
      <form onSubmit={simpan} noValidate>
        <br />
        <div className="isian">
          <label htmlFor={`${awalan}_tanggal_kirim`}>
            Tanggal kirim <span className="wajib">*</span>
          </label>
          <input
            id={`${awalan}_tanggal_kirim`}
            type="date"
            max={hariIni()}
            value={isian.tanggal_kirim}
            onChange={(event) => setIsian({ ...isian, tanggal_kirim: event.target.value })}
            disabled={!siap}
          />
          {errors.tanggal_kirim && <p className="error-isian">{errors.tanggal_kirim}</p>}
        </div>
        <div className="isian">
          <label htmlFor={`${awalan}_keterangan_kirim`}>Keterangan (misalnya nomor kontainer)</label>
          <input
            id={`${awalan}_keterangan_kirim`}
            value={isian.keterangan_kirim}
            onChange={(event) => setIsian({ ...isian, keterangan_kirim: event.target.value })}
            disabled={!siap}
          />
          {errors.keterangan_kirim && <p className="error-isian">{errors.keterangan_kirim}</p>}
        </div>
        {!siap && <p className="catatan">Belum semua bengkel lolos inspeksi</p>}
        {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
        <button type="submit" className="tombol tombol-utama" disabled={!siap || sedangProses || offline}>
          Catat Pengiriman
        </button>
      </form>
    </section>
  )
}

// Isi halaman H-10 Pengiriman: kartu pesanan dengan status per bengkel dan form Catat Pengiriman (FR-28).
function IsiPengiriman() {
  const [daftar, setDaftar] = useState(null)
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })

  // Mengambil daftar pesanan siap dikirim dan dalam produksi dari API.
  const muatData = useCallback(async () => {
    const hasil = await panggilApi('/api/pengiriman')
    if (hasil.ok) setDaftar(hasil.data)
    else setPesan({ jenis: 'error', teks: hasil.pesan })
  }, [])

  useEffect(() => {
    muatData()
  }, [muatData])

  // Setelah simpan: tampilkan pesan sukses atau error, dan muat ulang daftar jika data sudah berubah.
  async function setelahSimpan(hasil, pesanan) {
    if (hasil.ok) {
      setPesan({ jenis: 'sukses', teks: `Pengiriman ${kodeTampil('PSN', pesanan.id)} berhasil dicatat. Status pesanan: Dikirim` })
      await muatData()
    } else {
      setPesan({ jenis: 'error', teks: hasil.pesan })
      if (hasil.status === 409 || hasil.status === 404) await muatData()
    }
  }

  return (
    <>
      <h1>Pengiriman</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      {!daftar && pesan.jenis !== 'error' && <p>Memuat...</p>}
      {daftar && daftar.length === 0 && <KotakKosong teks="Tidak ada pesanan yang sedang diproduksi atau siap dikirim" />}
      {daftar && daftar.map((pesanan) => <KartuPesanan key={pesanan.id} pesanan={pesanan} onSelesai={setelahSimpan} />)}
    </>
  )
}

// Halaman H-10 Pengiriman: kartu pesanan dengan status per bengkel dan form Catat Pengiriman (FR-28).
// Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanPengiriman() {
  return (
    <HalamanTerlindungi role="admin">
      <IsiPengiriman />
    </HalamanTerlindungi>
  )
}
