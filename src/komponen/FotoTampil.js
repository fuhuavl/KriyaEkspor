// Menampilkan satu foto dengan judul kecil di atasnya. Tidak tampil apa-apa jika src kosong.
// Terhubung dengan:
//  - Dipakai oleh: app/admin/ (2 file), app/eksportir/ (3 file), app/perajin/ (2 file), komponen/
//      (1 file)
export default function FotoTampil({ src, alt, judul }) {
  if (!src) return null
  return (
    <figure className="foto-tampil">
      {judul && <figcaption>{judul}</figcaption>}
      <a href={src} target="_blank" rel="noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} />
      </a>
    </figure>
  )
}
