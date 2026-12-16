'use client'
// H-15 Detail Penugasan: info pesanan, kotak Batch Bahan, Status Produksi, Harga Pokok,
// gambar desain berwatermark, riwayat inspeksi (FR-11 sampai FR-14). Saat offline, status produksi
// disimpan sebagai draf dan kotak lain nonaktif (FR-05).
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import TabelGeser from '@/komponen/TabelGeser.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import GambarWatermark from '@/komponen/GambarWatermark.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { simpanDraf } from '@/lib/draf.js'
import { formatRupiah, kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'
import { cekStatusProduksi } from '@/aturan/status.js'
import { validasiHargaPokok, validasiStatusProduksi } from '@/aturan/validasi.js'
import { STATUS_PRODUKSI } from '@/aturan/nilai.js'

const BUTIR = ['cek_ukuran', 'cek_kadar_air', 'cek_konstruksi', 'cek_finishing', 'cek_permukaan']

// Kotak berisi satu form kecil dengan satu tombol simpan. butuhKoneksi: nonaktif saat offline.
function KotakForm({ judul, labelTombol, terkunci, sedangProses, butuhKoneksi, onSimpan, children }) {
  return (
    <form className="kotak" onSubmit={onSimpan} noValidate>
      <h2>{judul}</h2>
      {children}
      {butuhKoneksi && <p className="pesan-offline">Butuh koneksi internet</p>}
      <button type="submit" className="tombol tombol-utama" disabled={terkunci || sedangProses || butuhKoneksi}>
        {labelTombol}
      </button>
    </form>
  )
}

// Menampilkan pesan error kecil di bawah kotak; tidak menampilkan apa-apa jika teks kosong.
function Galat({ teks }) {
  return teks ? <p className="error-isian">{teks}</p> : null
}

// Isi halaman H-15 Detail Penugasan: info pesanan, kotak Batch Bahan, Status Produksi, Harga Pokok, gambar desain berwatermark, riwayat inspeksi (FR-11 sampai FR-14). Saat offline, status produksi disimpan sebagai draf dan kotak lain nonaktif (FR-05).
function IsiDetail({ id }) {
  const { pengguna, offline, segarkanDraf } = useApp()
  const [penugasan, setPenugasan] = useState(null)
  const [daftarBatch, setDaftarBatch] = useState([])
  const [isian, setIsian] = useState({})
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  // Mengambil detail penugasan dan daftar batch bengkel dari API lalu mengisi semua kotak form.
  const muatData = useCallback(async () => {
    const [hasil, batch] = await Promise.all([panggilApi(`/api/penugasan/${id}`), panggilApi('/api/batch')])
    if (!hasil.ok) return setPesan({ jenis: 'error', teks: hasil.pesan })
    const data = hasil.data
    setPenugasan(data)
    setDaftarBatch(batch.ok ? batch.data : [])
    setIsian({
      batch_id: data.batch_id ? String(data.batch_id) : '',
      status: STATUS_PRODUKSI.includes(data.status) ? data.status : '',
      catatan: data.catatan,
      harga_pokok_per_unit: data.harga_pokok_per_unit ? String(data.harga_pokok_per_unit) : ''
    })
  }, [id])

  useEffect(() => {
    muatData()
  }, [muatData])

  if (!penugasan) {
    return (
      <>
        <Pesan jenis={pesan.jenis} teks={pesan.teks} />
        {pesan.teks ? (
          <Link href="/perajin/penugasan" className="tombol tombol-kedua">
            Kembali
          </Link>
        ) : (
          <p>Memuat...</p>
        )}
      </>
    )
  }

  const terkunci = penugasan.status === 'Lolos inspeksi'
  // Menyimpan ketikan pengguna ke state isian.
  const ubah = (event) => setIsian({ ...isian, [event.target.name]: event.target.value })

  // Fungsi bersama untuk ketiga kotak: jika isian valid kirim PUT ke API, lalu tampilkan pesan dan muat ulang data.
  async function kirim(alamat, data, errorIsian, teksSukses) {
    if (Object.keys(errorIsian).length > 0) {
      setErrors(errorIsian)
      return document.getElementById(Object.keys(errorIsian)[0])?.focus()
    }
    setSedangProses(true)
    const hasil = await panggilApi(alamat, { metode: 'PUT', data })
    setSedangProses(false)
    setErrors(hasil.ok ? {} : hasil.errors || {})
    setPesan({ jenis: hasil.ok ? 'sukses' : 'error', teks: hasil.ok ? teksSukses : hasil.pesan })
    if (hasil.ok || hasil.status === 409) await muatData()
  }

  // Kotak Batch Bahan: pilih batch bahan untuk penugasan ini.
  function simpanBatch(event) {
    event.preventDefault()
    const errorIsian = isian.batch_id ? {} : { batch_id: 'Batch tidak ditemukan untuk bengkel ini' }
    kirim(`/api/penugasan/${id}/batch`, { batch_id: isian.batch_id }, errorIsian, 'Batch bahan berhasil dipilih')
  }

  // Kotak Status Produksi: validasi status; offline disimpan sebagai draf, online dikirim ke API.
  function simpanStatus(event) {
    event.preventDefault()
    const masalah = cekStatusProduksi(penugasan, isian.status)
    const errorIsian = masalah ? { status: masalah.pesan } : validasiStatusProduksi(isian)
    const data = { status: isian.status, catatan: isian.catatan }
    if (offline && Object.keys(errorIsian).length === 0) {
      setErrors({})
      const hasilDraf = simpanDraf(pengguna.id, 'status_produksi', { penugasan_id: penugasan.id, ...data })
      if (hasilDraf.ok) segarkanDraf()
      return setPesan(hasilDraf.ok ? { jenis: 'sukses', teks: 'Tersimpan sebagai draf. Kirim saat sudah online.' } : { jenis: 'error', teks: hasilDraf.pesan })
    }
    kirim(`/api/penugasan/${id}/status`, data, errorIsian, `Status produksi menjadi ${isian.status}`)
  }

  // Kotak Harga Pokok: simpan harga pokok per unit.
  function simpanHarga(event) {
    event.preventDefault()
    const data = { harga_pokok_per_unit: isian.harga_pokok_per_unit }
    kirim(`/api/penugasan/${id}/harga-pokok`, data, validasiHargaPokok(data), 'Harga pokok berhasil disimpan')
  }

  const { pesanan } = penugasan
  return (
    <>
      <div className="baris-atas">
        <h1>Penugasan {kodeTampil('PNG', penugasan.id)}</h1>
        <LabelStatus status={penugasan.status} />
      </div>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      <section className="kotak">
        <dl className="data-ringkas">
          <dt>Pesanan</dt>
          <dd>{kodeTampil('PSN', pesanan.id)}</dd>
          <dt>Nama produk</dt>
          <dd>{pesanan.nama_produk}</dd>
          <dt>Spesifikasi</dt>
          <dd>{pesanan.spesifikasi}</dd>
          <dt>Jumlah unit</dt>
          <dd>{penugasan.jumlah} unit</dd>
          <dt>Tenggat</dt>
          <dd>{formatTanggal(pesanan.tenggat)}</dd>
          <dt>Desain</dt>
          <dd>{pesanan.desain ? `${kodeTampil('DSN', pesanan.desain.id)} ${pesanan.desain.nama}` : '-'}</dd>
        </dl>
        {pesanan.desain?.foto && (
          <GambarWatermark src={pesanan.desain.foto} alt={`Gambar desain ${pesanan.desain.nama}`} namaBengkel={penugasan.nama_bengkel} />
        )}
        {terkunci && <p className="catatan">Penugasan sudah lolos inspeksi dan tidak bisa diubah</p>}
      </section>

      <KotakForm judul="Batch Bahan" labelTombol="Simpan Batch" terkunci={terkunci} sedangProses={sedangProses} butuhKoneksi={offline} onSimpan={simpanBatch}>
        <div className="isian">
          <label htmlFor="batch_id">Batch yang dipakai</label>
          <select id="batch_id" name="batch_id" value={isian.batch_id} onChange={ubah} disabled={terkunci}>
            <option value="">Pilih batch</option>
            {daftarBatch.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {kodeTampil('BCH', batch.id)} · {batch.jenis_bahan} · {formatTanggal(batch.tanggal_terima)} · {batch.status}
              </option>
            ))}
          </select>
          <Galat teks={errors.batch_id} />
        </div>
      </KotakForm>

      <KotakForm judul="Status Produksi" labelTombol={offline ? 'Simpan sebagai Draf' : 'Simpan Status'} terkunci={terkunci} sedangProses={sedangProses} onSimpan={simpanStatus}>
        <div className="isian">
          <label htmlFor="status">Status produksi</label>
          <select id="status" name="status" value={isian.status} onChange={ubah} disabled={terkunci}>
            <option value="">Pilih status produksi</option>
            {STATUS_PRODUKSI.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <Galat teks={errors.status} />
        </div>
        <div className="isian">
          <label htmlFor="catatan">Catatan produksi</label>
          <textarea id="catatan" name="catatan" rows={2} value={isian.catatan} onChange={ubah} disabled={terkunci} />
          <Galat teks={errors.catatan} />
        </div>
      </KotakForm>

      <KotakForm judul="Harga Pokok" labelTombol="Simpan Harga Pokok" sedangProses={sedangProses} butuhKoneksi={offline} onSimpan={simpanHarga}>
        <p className="catatan">Harga dari eksportir: {formatRupiah(pesanan.harga_per_unit)} per unit</p>
        <div className="isian">
          <label htmlFor="harga_pokok_per_unit">Harga pokok per unit (Rp)</label>
          <input id="harga_pokok_per_unit" name="harga_pokok_per_unit" type="number" inputMode="numeric" value={isian.harga_pokok_per_unit} onChange={ubah} />
          <Galat teks={errors.harga_pokok_per_unit} />
        </div>
      </KotakForm>

      <section className="kotak">
        <h2>Riwayat Inspeksi</h2>
        {penugasan.inspeksi.length === 0 ? (
          <KotakKosong teks="Belum diinspeksi" />
        ) : (
          <TabelGeser>
            <table>
              <thead>
                <tr>
                  <th>Inspeksi ke</th>
                  <th>Tanggal</th>
                  <th>Hasil</th>
                  <th>Butir tidak sesuai</th>
                  <th>Catatan</th>
                </tr>
              </thead>
              <tbody>
                {penugasan.inspeksi.map((inspeksi) => (
                  <tr key={inspeksi.id}>
                    <td>{inspeksi.inspeksi_ke}</td>
                    <td>{formatTanggal(inspeksi.tanggal)}</td>
                    <td>
                      <LabelStatus status={inspeksi.hasil} />
                    </td>
                    <td>{BUTIR.filter((butir) => !inspeksi[butir]).length}</td>
                    <td>{inspeksi.catatan || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TabelGeser>
        )}
      </section>
      <Link href="/perajin/penugasan" className="tombol tombol-kedua">
        Kembali
      </Link>
    </>
  )
}

// Halaman H-15 Detail Penugasan: info pesanan, kotak Batch Bahan, Status Produksi, Harga Pokok, gambar desain berwatermark, riwayat inspeksi (FR-11 sampai FR-14). Saat offline, status produksi disimpan sebagai draf dan kotak lain nonaktif (FR-05).
// Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanDetailPenugasan({ params }) {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiDetail id={params.id} />
    </HalamanTerlindungi>
  )
}
