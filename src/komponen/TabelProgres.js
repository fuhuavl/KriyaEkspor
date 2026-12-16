// Tabel progres per bengkel dalam satu pesanan, tanpa harga pokok (Bagian 8.4 aturan 5).
import { kodeTampil } from '@/lib/format.js'
import LabelStatus from './LabelStatus.js'
import TabelGeser from './TabelGeser.js'
import KotakKosong from './KotakKosong.js'

// Tabel progres pesanan per bengkel (status produksi, inspeksi terakhir, bukti asal batch).
export default function TabelProgres({ progres }) {
  if (!progres || progres.length === 0) {
    return <KotakKosong teks="Pesanan belum dibagi ke bengkel" />
  }
  return (
    <TabelGeser>
      <table>
        <thead>
          <tr>
            <th>Bengkel</th>
            <th>Lokasi</th>
            <th>Jumlah unit</th>
            <th>Status produksi</th>
            <th>Inspeksi terakhir</th>
            <th>Bukti asal batch</th>
          </tr>
        </thead>
        <tbody>
          {progres.map((baris) => (
            <tr key={baris.id}>
              <td>
                {kodeTampil('BKL', baris.bengkel_id)} {baris.nama_bengkel}
              </td>
              <td>{baris.lokasi}</td>
              <td>{baris.jumlah}</td>
              <td>
                <LabelStatus status={baris.status} />
              </td>
              <td>{baris.inspeksi_terakhir ? <LabelStatus status={baris.inspeksi_terakhir} /> : 'Belum diinspeksi'}</td>
              <td>{baris.status_batch ? <LabelStatus status={baris.status_batch} /> : 'Batch belum dipilih'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TabelGeser>
  )
}
