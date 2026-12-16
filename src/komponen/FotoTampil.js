// Menampilkan satu foto dengan judul kecil di atasnya. Tidak tampil apa-apa jika src kosong.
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
