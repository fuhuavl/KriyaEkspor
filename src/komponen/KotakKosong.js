// Tulisan saat daftar kosong, misalnya "Belum ada pesanan".
// Terhubung dengan:
//  - Dipakai oleh: app/admin/ (4 file), app/draf/ (1 file), app/eksportir/ (3 file), app/perajin/
//      (3 file), komponen/ (1 file)
export default function KotakKosong({ teks }) {
  return <p className="kotak-kosong">{teks}</p>
}
