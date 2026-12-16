// Alamat tidak dikenal (Bagian 14.4). Tautan "/" mengarahkan ke beranda role atau Login.
import Link from 'next/link'

// Halaman untuk alamat yang tidak ada, dengan tombol kembali ke beranda.
export default function TidakDitemukan() {
  return (
    <main className="isi-halaman">
      <h1>Halaman tidak ditemukan</h1>
      <Link href="/" className="tombol tombol-utama">
        Kembali ke beranda
      </Link>
    </main>
  )
}
