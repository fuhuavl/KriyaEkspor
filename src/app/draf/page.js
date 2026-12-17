'use client'
// H-02 Draf: daftar draf milik pengguna, tombol Kirim, Kirim Semua dan Hapus (FR-06, Bagian 8.3).
// Terhubung dengan:
//  - Alamat halaman: /draf
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, KotakKosong.js
//  - Memakai: konteks/AppContext.js, lib/api.js, lib/draf.js, lib/format.js, lib/tanggal.js,
//      aturan/status.js
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { catatGagal, daftarDraf, hapusDraf, NAMA_JENIS_DRAF, tujuanDraf } from '@/lib/draf.js'
import { kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'
import { AKSI_PERAJIN, hasilChecklist } from '@/aturan/status.js'

// Ringkasan isi draf agar mudah dikenali.
function ringkasan(draf) {
  const data = draf.data
  if (draf.jenis === 'aksi_pesanan') return `${kodeTampil('PNG', data.penugasan_id)}: ${AKSI_PERAJIN[data.aksi]?.nama || data.aksi}`
  return `${kodeTampil('PNG', data.penugasan_id)}, hasil ${hasilChecklist(data)}`
}

// "2026-12-16T08:30:00.000Z" menjadi "16 Des 2026 15.30" (jam laptop).
function waktuDibuat(iso) {
  const waktu = new Date(iso)
  const tanggal = `${waktu.getFullYear()}-${String(waktu.getMonth() + 1).padStart(2, '0')}-${String(waktu.getDate()).padStart(2, '0')}`
  return `${formatTanggal(tanggal)} ${String(waktu.getHours()).padStart(2, '0')}.${String(waktu.getMinutes()).padStart(2, '0')}`
}

// Isi halaman H-02 Draf: daftar draf milik pengguna, tombol Kirim, Kirim Semua dan Hapus (FR-06, Bagian 8.3).
function IsiDraf() {
  const { pengguna, offline, segarkanDraf } = useApp()
  const [daftar, setDaftar] = useState([])
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  // Membaca draf milik pengguna dari localStorage dan memperbarui angka Draf (n) di menu atas.
  const muatDraf = useCallback(() => {
    setDaftar(daftarDraf(pengguna.id))
    segarkanDraf()
  }, [pengguna, segarkanDraf])

  useEffect(() => {
    muatDraf()
  }, [muatDraf])

  // Mengirim satu draf ke API form aslinya. Berhasil = draf dihapus; gagal = alasan dicatat.
  async function kirimSatu(draf) {
    const tujuan = tujuanDraf(draf)
    const hasil = await panggilApi(tujuan.alamat, { metode: tujuan.metode, data: tujuan.data })
    if (hasil.ok) hapusDraf(draf.id)
    else catatGagal(draf.id, hasil.pesan)
    return hasil
  }

  // Mengirim satu draf ke server; draf yang berhasil dihapus dari browser.
  async function tekanKirim(draf) {
    setSedangProses(true)
    const hasil = await kirimSatu(draf)
    setSedangProses(false)
    setPesan(hasil.ok ? { jenis: 'sukses', teks: `${NAMA_JENIS_DRAF[draf.jenis]} berhasil dikirim` } : { jenis: 'error', teks: hasil.pesan })
    muatDraf()
  }

  // Mengirim semua draf berurutan lalu menampilkan ringkasan: berapa terkirim dan berapa gagal.
  async function tekanKirimSemua() {
    setSedangProses(true)
    let terkirim = 0
    let gagal = 0
    for (const draf of daftarDraf(pengguna.id)) {
      const hasil = await kirimSatu(draf)
      if (hasil.ok) terkirim += 1
      else gagal += 1
    }
    setSedangProses(false)
    setPesan({ jenis: gagal === 0 ? 'sukses' : 'error', teks: `${terkirim} draf terkirim, ${gagal} gagal` })
    muatDraf()
  }

  // Menghapus satu draf dari browser setelah pengguna mengonfirmasi.
  function tekanHapus(draf) {
    if (!window.confirm('Hapus draf ini? Isiannya tidak bisa dikembalikan.')) return
    hapusDraf(draf.id)
    setPesan({ jenis: 'sukses', teks: 'Draf dihapus' })
    muatDraf()
  }

  return (
    <>
      <div className="baris-atas">
        <h1>Draf</h1>
        <button type="button" className="tombol tombol-utama" onClick={tekanKirimSemua} disabled={offline || sedangProses || daftar.length === 0}>
          Kirim Semua
        </button>
      </div>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      {offline && <p className="pesan-offline">Sedang offline. Draf bisa dikirim setelah online.</p>}
      {daftar.length === 0 && <KotakKosong teks="Tidak ada draf" />}
      {daftar.map((draf) => (
        <section key={draf.id} className="kotak">
          <h2>{NAMA_JENIS_DRAF[draf.jenis]}</h2>
          <p>{ringkasan(draf)}</p>
          <p className="catatan">Dibuat {waktuDibuat(draf.dibuat)}</p>
          {draf.pesan_gagal && <p className="error-isian">Gagal dikirim: {draf.pesan_gagal}</p>}
          <div className="baris-tombol">
            <button type="button" className="tombol tombol-utama" onClick={() => tekanKirim(draf)} disabled={offline || sedangProses}>
              Kirim
            </button>
            <button type="button" className="tombol tombol-kedua" onClick={() => tekanHapus(draf)} disabled={sedangProses}>
              Hapus
            </button>
          </div>
        </section>
      ))}
    </>
  )
}

// Halaman H-02 Draf: daftar draf milik pengguna, tombol Kirim, Kirim Semua dan Hapus (FR-06, Bagian 8.3).
// Dilindungi HalamanTerlindungi (hanya role admin dan perajin).
export default function HalamanDraf() {
  return (
    <HalamanTerlindungi role={['admin', 'perajin']}>
      <IsiDraf />
    </HalamanTerlindungi>
  )
}
