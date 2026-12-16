// Pembungkus tabel agar tabel lebar bisa digeser tanpa merusak halaman.
export default function TabelGeser({ children }) {
  return <div className="tabel-geser">{children}</div>
}
