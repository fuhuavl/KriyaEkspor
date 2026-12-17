'use client'
// H-15 Detail Pesanan Masuk: info pesanan, foto referensi dan gambar desain, lalu aksi sesuai status:
// Menunggu konfirmasi: Terima / Minta bahan / Tolak (harga diisi jika pesanan custom).
// Menunggu bahan: Bahan diterima setelah admin meneruskan ke pemasok.
// Dalam proses atau Perlu perbaikan: Tandai selesai produksi dengan foto hasil.
// Menunggu acc harga: perajin menunggu eksportir menyetujui harga (pesanan custom).
// Lolos inspeksi: Tandai sudah dikirim. Saat offline, aksi disimpan sebagai draf (FR-05).
// Terhubung dengan:
//  - Alamat halaman: /perajin/penugasan/[id]
//  - Komponen (src/komponen/): HalamanTerlindungi.js, Pesan.js, LabelStatus.js, TabelGeser.js,
//      KotakKosong.js, FotoTampil.js, InputFoto.js
//  - API yang dipanggil (src/app/api/): /api/penugasan/[id], /api/penugasan/[id]/aksi
//  - Memakai: konteks/AppContext.js, lib/api.js, lib/draf.js, lib/format.js, lib/tanggal.js,
//      aturan/status.js, aturan/nilai.js
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import HalamanTerlindungi from '@/komponen/HalamanTerlindungi.js'
import Pesan from '@/komponen/Pesan.js'
import LabelStatus from '@/komponen/LabelStatus.js'
import TabelGeser from '@/komponen/TabelGeser.js'
import KotakKosong from '@/komponen/KotakKosong.js'
import FotoTampil from '@/komponen/FotoTampil.js'
import InputFoto from '@/komponen/InputFoto.js'
import { useApp } from '@/konteks/AppContext.js'
import { panggilApi } from '@/lib/api.js'
import { simpanDraf } from '@/lib/draf.js'
import { formatHarga, kodeTampil } from '@/lib/format.js'
import { formatTanggal } from '@/lib/tanggal.js'
import { AKSI_PERAJIN, cekAksi } from '@/aturan/status.js'
import { JENIS_BAHAN, SATUAN_VOLUME } from '@/aturan/nilai.js'

const BUTIR = ['cek_ukuran', 'cek_kadar_air', 'cek_konstruksi', 'cek_finishing', 'cek_permukaan']

const BARIS_BAHAN = { jenis_bahan: '', jumlah: '', satuan: '', detail: '' }
const MAKS_BAHAN = 10

const KOSONG = { harga_per_unit: '', alasan: '', bahan: [BARIS_BAHAN], foto_hasil: null, catatan: '', keterangan_kirim: '' }

// Pesan error kecil di bawah kolom; tidak tampil apa-apa jika teks kosong.
function Galat({ teks }) {
  return teks ? <p className="error-isian">{teks}</p> : null
}

// Satu kolom isian dengan label.
function Isian({ nama, label, wajib, error, children }) {
  return (
    <div className="isian">
      <label htmlFor={nama}>
        {label} {wajib && <span className="wajib">*</span>}
      </label>
      {children}
      <Galat teks={error} />
    </div>
  )
}

// Isi halaman Detail Pesanan Masuk.
function IsiDetail({ id }) {
  const { pengguna, offline, segarkanDraf } = useApp()
  const [penugasan, setPenugasan] = useState(null)
  const [isian, setIsian] = useState(KOSONG)
  const [pilihan, setPilihan] = useState('')
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState({ jenis: '', teks: '' })
  const [sedangProses, setSedangProses] = useState(false)

  // Mengambil detail pesanan masuk dari API.
  const muatData = useCallback(async () => {
    const hasil = await panggilApi(`/api/penugasan/${id}`)
    if (!hasil.ok) return setPesan({ jenis: 'error', teks: hasil.pesan })
    setPenugasan(hasil.data)
    setIsian(KOSONG)
    setPilihan('')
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

  const { pesanan, permintaan } = penugasan
  // Menyimpan ketikan pengguna ke state isian.
  const ubah = (event) => setIsian({ ...isian, [event.target.name]: event.target.value })

  // Menjalankan satu aksi: cek di browser, lalu kirim ke API (online) atau simpan sebagai draf (offline).
  async function jalankan(aksi, data, konfirmasi) {
    const info = { perluHarga: penugasan.perlu_harga, permintaanTerbuka: permintaan.filter((x) => x.status !== 'Diterima'), sudahDikirim: Boolean(pesanan.tanggal_kirim) }
    const masalah = cekAksi(penugasan, aksi, data, info)
    if (masalah) {
      setErrors(masalah.errors || {})
      setPesan({ jenis: 'error', teks: masalah.pesan })
      const pertama = Object.keys(masalah.errors || {})[0]
      if (pertama) document.getElementById(pertama)?.focus()
      return
    }
    if (konfirmasi && !window.confirm(konfirmasi)) return
    setErrors({})
    if (offline) {
      const hasilDraf = simpanDraf(pengguna.id, 'aksi_pesanan', { penugasan_id: penugasan.id, aksi, ...data })
      if (hasilDraf.ok) segarkanDraf()
      return setPesan(hasilDraf.ok ? { jenis: 'sukses', teks: 'Tersimpan sebagai draf. Kirim saat sudah online.' } : { jenis: 'error', teks: hasilDraf.pesan })
    }
    setSedangProses(true)
    const hasil = await panggilApi(`/api/penugasan/${id}/aksi`, { metode: 'PUT', data: { aksi, ...data } })
    setSedangProses(false)
    setErrors(hasil.ok ? {} : hasil.errors || {})
    setPesan({ jenis: hasil.ok ? 'sukses' : 'error', teks: hasil.ok ? `${AKSI_PERAJIN[aksi].nama} berhasil` : hasil.pesan })
    if (hasil.ok || hasil.status === 409) await muatData()
  }

  // Tombol kirim untuk setiap kotak aksi.
  const tombol = (label, aksi, data, konfirmasi) => (
    <button type="button" className="tombol tombol-utama" disabled={sedangProses} onClick={() => jalankan(aksi, data, konfirmasi)}>
      {offline ? `${label} (simpan sebagai draf)` : label}
    </button>
  )

  const kolomHarga = penugasan.perlu_harga && (
    <Isian nama="harga_per_unit" label="Harga per unit (Rp)" wajib error={errors.harga_per_unit}>
      <input id="harga_per_unit" name="harga_per_unit" type="number" inputMode="numeric" value={isian.harga_per_unit} onChange={ubah} />
      <p className="catatan">Pesanan custom: harga ini akan dilihat eksportir.</p>
    </Isian>
  )

  return (
    <>
      <div className="baris-atas">
        <h1>Pesanan {kodeTampil('PSN', pesanan.id)}</h1>
        <LabelStatus status={penugasan.status} />
      </div>
      <Pesan jenis={pesan.jenis} teks={pesan.teks} />
      <section className="kotak">
        <dl className="data-ringkas">
          <dt>Eksportir</dt>
          <dd>{pesanan.eksportir.nama}</dd>
          <dt>Nama produk</dt>
          <dd>{pesanan.nama_produk}</dd>
          <dt>Desain</dt>
          <dd>{pesanan.desain ? `${kodeTampil('DSN', pesanan.desain.id)} ${pesanan.desain.nama}` : 'Pesanan custom'}</dd>
          <dt>Spesifikasi</dt>
          <dd>{pesanan.spesifikasi}</dd>
          <dt>Jumlah unit</dt>
          <dd>{penugasan.jumlah} unit</dd>
          <dt>Harga per unit</dt>
          <dd>{formatHarga(pesanan.harga_per_unit)}</dd>
          <dt>Tenggat</dt>
          <dd>{formatTanggal(pesanan.tenggat)}</dd>
          {pesanan.tanggal_kirim && <dt>Dikirim</dt>}
          {pesanan.tanggal_kirim && (
            <dd>
              {formatTanggal(pesanan.tanggal_kirim)}
              {pesanan.keterangan_kirim ? ` · ${pesanan.keterangan_kirim}` : ''}
            </dd>
          )}
        </dl>
        <div className="baris-foto">
          <FotoTampil src={pesanan.foto_referensi} alt={`Foto referensi ${pesanan.nama_produk}`} judul="Foto referensi dari eksportir" />
          <FotoTampil src={pesanan.desain?.foto} alt={`Gambar desain ${pesanan.desain?.nama}`} judul="Gambar desain" />
        </div>
      </section>

      {penugasan.status === 'Menunggu konfirmasi' && (
        <section className="kotak">
          <h2>Terima pesanan ini?</h2>
          <p className="catatan">Pilih Terima jika bahan cukup. Jika bahan kurang, minta bahan lewat admin. Jika tidak sanggup, tolak dengan alasan.</p>
          <div className="pilihan-radio">
            {[
              ['terima', 'Terima, bahan cukup'],
              ['minta_bahan', 'Terima, tapi minta bahan'],
              ['tolak', 'Tolak pesanan']
            ].map(([nilai, teks]) => (
              <label key={nilai}>
                <input type="radio" name="pilihan" checked={pilihan === nilai} onChange={() => setPilihan(nilai)} />
                {teks}
              </label>
            ))}
          </div>
          <br />
          {pilihan === 'terima' && (
            <>
              {kolomHarga}
              {tombol('Terima Pesanan', 'terima', { harga_per_unit: isian.harga_per_unit })}
            </>
          )}
          {pilihan === 'minta_bahan' && (
            <>
              {kolomHarga}
              <FormBahan daftar={isian.bahan} setDaftar={(bahan) => setIsian({ ...isian, bahan })} errors={errors} />
              {tombol('Kirim Permintaan Bahan', 'minta_bahan', { harga_per_unit: isian.harga_per_unit, bahan: isian.bahan })}
            </>
          )}
          {pilihan === 'tolak' && (
            <>
              <Isian nama="alasan" label="Alasan penolakan" wajib error={errors.alasan}>
                <textarea id="alasan" name="alasan" rows={2} value={isian.alasan} onChange={ubah} />
              </Isian>
              {tombol('Tolak Pesanan', 'tolak', { alasan: isian.alasan }, 'Tolak pesanan ini? Eksportir akan melihat alasannya.')}
            </>
          )}
        </section>
      )}

      {permintaan.length > 0 && (
        <section className="kotak">
          <h2>Permintaan bahan</h2>
          {permintaan.map((item, i) => (
            <dl className="data-ringkas" key={item.id}>
              <dt>Bahan {i + 1}</dt>
              <dd>
                {item.jenis_bahan} {String(item.jumlah).replace('.', ',')} {item.satuan}
              </dd>
              {item.detail && <dt>Detail</dt>}
              {item.detail && <dd>{item.detail}</dd>}
              <dt>Status</dt>
              <dd>
                <LabelStatus status={item.status} />
              </dd>
              {item.pemasok && <dt>Pemasok</dt>}
              {item.pemasok && <dd>{item.pemasok}</dd>}
              {item.catatan_admin && <dt>Catatan admin</dt>}
              {item.catatan_admin && <dd>{item.catatan_admin}</dd>}
            </dl>
          ))}
          {penugasan.status === 'Menunggu bahan' &&
            (permintaan.every((x) => x.status === 'Diteruskan ke pemasok') ? (
              <>
                <br />
                {tombol('Bahan Sudah Diterima', 'bahan_diterima', {})}
              </>
            ) : (
              <p className="catatan">Menunggu admin meneruskan semua permintaan ke pemasok.</p>
            ))}
        </section>
      )}

      {penugasan.status === 'Menunggu acc harga' && (
        <section className="kotak">
          <h2>Menunggu persetujuan harga</h2>
          <p className="catatan">Harga {formatHarga(pesanan.harga_per_unit)} per unit sudah dikirim ke eksportir. Upload foto dan tandai selesai baru bisa setelah eksportir menyetujui harga.</p>
        </section>
      )}

      {penugasan.status === 'Dibatalkan' && (
        <section className="kotak">
          <h2>Pesanan dibatalkan</h2>
          <p>Eksportir tidak menyetujui harga yang diajukan.</p>
        </section>
      )}

      {['Dalam proses', 'Perlu perbaikan'].includes(penugasan.status) && (
        <section className="kotak">
          <h2>{penugasan.status === 'Perlu perbaikan' ? 'Perbaiki lalu tandai selesai' : 'Tandai selesai produksi'}</h2>
          {penugasan.status === 'Perlu perbaikan' && penugasan.inspeksi.length > 0 && (
            <p className="catatan">Catatan inspeksi terakhir: {penugasan.inspeksi[penugasan.inspeksi.length - 1].catatan || '-'}</p>
          )}
          <InputFoto id="foto_hasil" label="Foto hasil" wajib nilai={isian.foto_hasil} onChange={(foto) => setIsian({ ...isian, foto_hasil: foto })} error={errors.foto_hasil} />
          <Isian nama="catatan" label="Catatan untuk admin" error={errors.catatan}>
            <textarea id="catatan" name="catatan" rows={2} value={isian.catatan} onChange={ubah} />
          </Isian>
          {tombol('Tandai Selesai Produksi', 'selesai', { foto_hasil: isian.foto_hasil, catatan: isian.catatan })}
        </section>
      )}

      {penugasan.status === 'Selesai produksi' && (
        <section className="kotak">
          <h2>Menunggu inspeksi admin</h2>
          <FotoTampil src={penugasan.foto_hasil} alt="Foto hasil yang dikirim" judul="Foto hasil yang dikirim" />
        </section>
      )}

      {penugasan.status === 'Lolos inspeksi' && !pesanan.tanggal_kirim && (
        <section className="kotak">
          <h2>Lolos inspeksi, siap dikirim</h2>
          <Isian nama="keterangan_kirim" label="Keterangan (misalnya nomor kontainer)" error={errors.keterangan_kirim}>
            <input id="keterangan_kirim" name="keterangan_kirim" value={isian.keterangan_kirim} onChange={ubah} />
          </Isian>
          {tombol('Tandai Sudah Dikirim', 'kirim', { keterangan_kirim: isian.keterangan_kirim }, 'Tandai pesanan ini sudah dikirim?')}
        </section>
      )}

      {penugasan.status === 'Ditolak' && (
        <section className="kotak">
          <h2>Pesanan ditolak</h2>
          <p>Alasan: {penugasan.catatan || '-'}</p>
        </section>
      )}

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

// Daftar permintaan bahan: satu baris per jenis bahan (misalnya jati dan mahoni), bisa ditambah atau dihapus.
function FormBahan({ daftar, setDaftar, errors }) {
  const ubahBaris = (i, kolom, nilai) => setDaftar(daftar.map((baris, j) => (j === i ? { ...baris, [kolom]: nilai } : baris)))
  return (
    <>
      {errors.bahan && <p className="error-isian">{errors.bahan}</p>}
      {daftar.map((baris, i) => (
        <fieldset key={i} className="kotak">
          <legend>Bahan {i + 1}</legend>
          <Isian nama={`bahan_${i}_jenis_bahan`} label="Jenis bahan" wajib error={errors[`bahan_${i}_jenis_bahan`]}>
            <select id={`bahan_${i}_jenis_bahan`} value={baris.jenis_bahan} onChange={(e) => ubahBaris(i, 'jenis_bahan', e.target.value)}>
              <option value="">Pilih jenis bahan</option>
              {JENIS_BAHAN.map((jenis) => (
                <option key={jenis} value={jenis}>
                  {jenis}
                </option>
              ))}
            </select>
          </Isian>
          <Isian nama={`bahan_${i}_jumlah`} label="Jumlah bahan" wajib error={errors[`bahan_${i}_jumlah`]}>
            <input id={`bahan_${i}_jumlah`} type="number" inputMode="decimal" value={baris.jumlah} onChange={(e) => ubahBaris(i, 'jumlah', e.target.value)} />
          </Isian>
          <Isian nama={`bahan_${i}_satuan`} label="Satuan" wajib error={errors[`bahan_${i}_satuan`]}>
            <select id={`bahan_${i}_satuan`} value={baris.satuan} onChange={(e) => ubahBaris(i, 'satuan', e.target.value)}>
              <option value="">Pilih satuan</option>
              {SATUAN_VOLUME.map((satuan) => (
                <option key={satuan} value={satuan}>
                  {satuan}
                </option>
              ))}
            </select>
          </Isian>
          <Isian nama={`bahan_${i}_detail`} label="Detail permintaan" error={errors[`bahan_${i}_detail`]}>
            <textarea id={`bahan_${i}_detail`} rows={2} value={baris.detail} onChange={(e) => ubahBaris(i, 'detail', e.target.value)} placeholder="Misalnya: jati kering kadar air maksimal 12%" />
          </Isian>
          {daftar.length > 1 && (
            <button type="button" className="tombol tombol-kedua" onClick={() => setDaftar(daftar.filter((_, j) => j !== i))}>
              Hapus bahan {i + 1}
            </button>
          )}
        </fieldset>
      ))}
      {daftar.length < MAKS_BAHAN && (
        <button type="button" className="tombol tombol-kedua" onClick={() => setDaftar([...daftar, BARIS_BAHAN])}>
          + Tambah jenis bahan
        </button>
      )}
      <br />
      <br />
    </>
  )
}

// Halaman Detail Pesanan Masuk. Dilindungi HalamanTerlindungi (hanya role perajin).
export default function HalamanDetailPenugasan({ params }) {
  return (
    <HalamanTerlindungi role="perajin">
      <IsiDetail id={params.id} />
    </HalamanTerlindungi>
  )
}
