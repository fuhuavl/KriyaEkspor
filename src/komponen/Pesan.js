// Kotak pesan hijau (sukses) atau merah (error) di atas isi halaman.
// Terhubung dengan:
//  - Dipakai oleh: app/admin/ (7 file), app/draf/ (1 file), app/eksportir/ (6 file), app/login/ (1
//      file), app/perajin/ (6 file), komponen/ (1 file)
export default function Pesan({ jenis, teks }) {
  if (!teks) return null
  return (
    <div className={jenis === 'sukses' ? 'pesan pesan-sukses' : 'pesan pesan-error'} role="alert">
      {teks}
    </div>
  )
}
