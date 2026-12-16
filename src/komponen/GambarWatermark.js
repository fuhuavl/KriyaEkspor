// Gambar desain dengan tulisan watermark semi-transparan di atasnya; gambar tidak bisa
// diseret atau diklik kanan untuk disimpan (Bagian 8.7 langkah 3, Bagian 10.4).
export default function GambarWatermark({ src, alt, namaBengkel }) {
  return (
    <div className="gambar-watermark" onContextMenu={(event) => event.preventDefault()}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} draggable={false} onDragStart={(event) => event.preventDefault()} />
      <span className="teks-watermark" aria-hidden="true">
        RAHASIA — untuk {namaBengkel}
      </span>
    </div>
  )
}
