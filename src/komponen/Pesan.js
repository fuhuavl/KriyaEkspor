// Kotak pesan hijau (sukses) atau merah (error) di atas isi halaman.
export default function Pesan({ jenis, teks }) {
  if (!teks) return null
  return (
    <div className={jenis === 'sukses' ? 'pesan pesan-sukses' : 'pesan pesan-error'} role="alert">
      {teks}
    </div>
  )
}
