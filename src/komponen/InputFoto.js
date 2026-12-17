'use client'
// Memilih foto, memperkecil otomatis, menampilkan pratinjau dan tombol Hapus Foto (Bagian 10.4).
// Terhubung dengan:
//  - Memakai: lib/foto.js
//  - Dipakai oleh: app/perajin/desain/baru/page.js, app/perajin/penugasan/[id]/page.js,
//      komponen/FormPesanan.js
import { useState } from 'react'
import { kompresFoto } from '@/lib/foto.js'

// Kolom unggah foto: memperkecil foto, menampilkan pratinjau, dan tombol Hapus Foto.
export default function InputFoto({ id, label, wajib = false, nilai, onChange, error }) {
  const [errorBerkas, setErrorBerkas] = useState('')
  const [sedangProses, setSedangProses] = useState(false)

  // Saat pengguna memilih berkas: kompres foto lalu kirim hasilnya ke halaman lewat onChange; tampilkan error jika gagal.
  async function pilihBerkas(event) {
    const berkas = event.target.files?.[0]
    event.target.value = ''
    if (!berkas) return
    setSedangProses(true)
    try {
      const hasil = await kompresFoto(berkas)
      setErrorBerkas('')
      onChange(hasil)
    } catch (galat) {
      setErrorBerkas(galat.message)
    }
    setSedangProses(false)
  }

  return (
    <div className="isian">
      <label htmlFor={id}>
        {label} {wajib && <span className="wajib">*</span>}
      </label>
      {nilai ? (
        <div className="pratinjau-foto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={nilai} alt={`Pratinjau ${label.toLowerCase()}`} />
          <button type="button" className="tombol tombol-kedua" onClick={() => onChange(null)}>
            Hapus Foto
          </button>
        </div>
      ) : (
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" onChange={pilihBerkas} disabled={sedangProses} />
      )}
      {sedangProses && <p className="catatan">Memperkecil foto...</p>}
      {(errorBerkas || error) && <p className="error-isian">{errorBerkas || error}</p>}
    </div>
  )
}
