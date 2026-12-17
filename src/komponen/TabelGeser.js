// Pembungkus tabel agar tabel lebar bisa digeser tanpa merusak halaman.
// Terhubung dengan:
//  - Dipakai oleh: app/admin/ (3 file), app/eksportir/ (1 file), app/perajin/ (2 file)
export default function TabelGeser({ children }) {
  return <div className="tabel-geser">{children}</div>
}
