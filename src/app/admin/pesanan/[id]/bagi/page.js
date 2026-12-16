'use client'
// H-06 Pembagian: tabel bengkel cocok dengan isian jumlah, ringkasan total, Simpan Pembagian (FR-25).
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import TabelGeser from '@/komponen/TabelGeser.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { kodeTampil } from '@/lib/format.js'
import { cekPembagian } from '@/aturan/status.js'

// Isi halaman H-06 Pembagian: tabel bengkel cocok dengan isian jumlah, ringkasan total, Simpan Pembagian (FR-25).
function IsiPembagian({ id }) {
  const { offline } = useApp()
  const [data, setData] = useState(null)
  const [jumlah, setJumlah] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [errorServer, setErrorServer] = useState({})
  const [sedangProses, setSedangProses] = useState(false)
  const [selesai, setSelesai] = useState(false)

  // Mengambil data pembagian (pesanan dan bengkel kandidat) dari API dan mengosongkan isian jumlah.
  const muatData = useCallback(async () => {
    const hasil = await panggilApi(`/api/pesanan/${id}/pembagian`)
    if (!hasil.ok) return setPesan({ jenis: 'error', teks: hasil.pesan })
    setData(hasil.data)
    setJumlah(Object.fromEntries(hasil.data.kandidat.map((bengkel) => [bengkel.id, '0'])))
  }, [id])

  useEffect(() => {
    muatData()
  }, [muatData])

  const kembali = (
    <Link href={`/admin/pesanan/${id}`} className="tombol tombol-kedua">
      Kembali
    </Link>
  )

  if (!data) {
    return (
      <>
        <Pesan jenis={pesan.jenis} teks={pesan.teks} />
        {pesan.teks ? kembali : <p>Memuat...</p>}
      </>
    )
  }

  const { pesanan, kandidat } = data
  const errors = cekPembagian(pesanan, kandidat, jumlah)
  const sudahDibagi = Object.values(jumlah).reduce((total, isi) => total + (Number(isi) || 0), 0)
  const bolehSimpan = Object.keys(errors).length === 0 && !sedangProses && !selesai && !offline

  // Simpan pembagian pesanan ke bengkel lewat API; jika sukses tampilkan pesan, jika gagal tampilkan error dari server.
  async function simpan() {
    setSedangProses(true)
    const hasil = await panggilApi(`/api/pesanan/${id}/pembagian`, { metode: 'POST', data: { jumlah } })
    setSedangProses(false)
    if (hasil.ok) {
      setSelesai(true)
      setErrorServer({})
      return setPesan({ jenis: 'sukses', teks: `Pesanan ${kodeTampil('PSN', pesanan.id)} berhasil dibagi ke bengkel` })
    }
    setErrorServer(hasil.errors || {})
    setPesan({ jenis: 'error', teks: hasil.pesan })
    if (hasil.status === 409) await muatData()
  }

  const errorTampil = { ...errors, ...errorServer }

  return (
    <>
      <h1>Bagi Pesanan {kodeTampil('PSN', pesanan.id)}</h1>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      <section className="kotak">
        <p className="catatan">
          {pesanan.nama_produk} · {pesanan.jenis_produk}
        </p>
        <p className="ringkasan-total">
          Jumlah pesanan: {pesanan.jumlah} unit. Sudah dibagi: {sudahDibagi} unit. Kurang: {pesanan.jumlah - sudahDibagi} unit.
        </p>
        {errorTampil.pesanan && <p className="error-isian">{errorTampil.pesanan}</p>}
        {errorTampil.kapasitas && <p className="error-isian">{errorTampil.kapasitas}</p>}
        {!errorTampil.pesanan && !errorTampil.kapasitas && errorTampil.total && (
          <p className="error-isian">{errorTampil.total}</p>
        )}
      </section>
      {kandidat.length === 0 ? (
        <KotakKosong teks="Tidak ada bengkel dengan jenis produk ini" />
      ) : (
        <TabelGeser>
          <table>
            <thead>
              <tr>
                <th>Bengkel</th>
                <th>Lokasi</th>
                <th>Sisa kapasitas</th>
                <th>Penugasan aktif</th>
                <th>Jumlah unit</th>
              </tr>
            </thead>
            <tbody>
              {kandidat.map((bengkel) => (
                <tr key={bengkel.id}>
                  <td>
                    {kodeTampil('BKL', bengkel.id)} {bengkel.nama}
                  </td>
                  <td>{bengkel.lokasi}</td>
                  <td>{bengkel.sisa_kapasitas} unit</td>
                  <td>{bengkel.penugasan_aktif}</td>
                  <td>
                    <input
                      id={`bengkel_${bengkel.id}`}
                      type="number"
                      inputMode="numeric"
                      min="0"
                      aria-label={`Jumlah unit untuk ${bengkel.nama}`}
                      value={jumlah[bengkel.id] ?? ''}
                      disabled={selesai}
                      onChange={(event) => setJumlah({ ...jumlah, [bengkel.id]: event.target.value })}
                    />
                    {errorTampil[`bengkel_${bengkel.id}`] && (
                      <p className="error-isian">{errorTampil[`bengkel_${bengkel.id}`]}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabelGeser>
      )}
      {offline && <p className="pesan-offline">Butuh koneksi internet</p>}
      <div className="baris-tombol">
        <button type="button" className="tombol tombol-utama" disabled={!bolehSimpan} onClick={simpan}>
          Simpan Pembagian
        </button>
        {kembali}
      </div>
    </>
  )
}

// Halaman H-06 Pembagian: tabel bengkel cocok dengan isian jumlah, ringkasan total, Simpan Pembagian (FR-25).
// Dilindungi HalamanTerlindungi (hanya role admin).
export default function HalamanPembagian({ params }) {
  return (
    <HalamanTerlindungi role="admin">
      <IsiPembagian id={params.id} />
    </HalamanTerlindungi>
  )
}
