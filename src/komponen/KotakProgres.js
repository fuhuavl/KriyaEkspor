// Progres pesanan di bengkel untuk admin dan eksportir: status, alasan tolak, permintaan bahan,
// foto hasil perajin dan inspeksi terakhir. Harga pokok tidak pernah ditampilkan.
// Terhubung dengan:
//  - Memakai: lib/format.js, komponen/LabelStatus.js, komponen/KotakKosong.js,
//      komponen/FotoTampil.js
//  - Dipakai oleh: app/admin/pesanan/[id]/page.js, app/eksportir/pesanan/[id]/page.js
import { kodeTampil } from '@/lib/format.js'
import LabelStatus from './LabelStatus.js'
import KotakKosong from './KotakKosong.js'
import FotoTampil from './FotoTampil.js'

// Kotak progres satu pesanan.
export default function KotakProgres({ progres }) {
  if (!progres) return <KotakKosong teks="Belum ada bengkel untuk pesanan ini" />
  return (
    <>
      <dl className="data-ringkas">
        <dt>Bengkel</dt>
        <dd>
          {kodeTampil('BKL', progres.bengkel_id)} {progres.nama_bengkel} ({progres.lokasi})
        </dd>
        <dt>Status di bengkel</dt>
        <dd>
          <LabelStatus status={progres.status} />
        </dd>
        {progres.alasan_tolak && <dt>Alasan ditolak</dt>}
        {progres.alasan_tolak && <dd>{progres.alasan_tolak}</dd>}
        {progres.permintaan.length > 0 && <dt>Permintaan bahan</dt>}
        {progres.permintaan.length > 0 && (
          <dd>
            {progres.permintaan.map((isi) => (
              <div key={isi.id}>
                {isi.jenis_bahan} {String(isi.jumlah).replace('.', ',')} {isi.satuan} · <LabelStatus status={isi.status} />
                {isi.pemasok ? ` · ${isi.pemasok}` : ''}
              </div>
            ))}
          </dd>
        )}
        <dt>Inspeksi terakhir</dt>
        <dd>
          {progres.inspeksi_terakhir ? (
            <>
              Ke-{progres.inspeksi_terakhir.ke} <LabelStatus status={progres.inspeksi_terakhir.hasil} />
              {progres.inspeksi_terakhir.catatan ? ` · ${progres.inspeksi_terakhir.catatan}` : ''}
            </>
          ) : (
            'Belum diinspeksi'
          )}
        </dd>
      </dl>
      <FotoTampil src={progres.foto_hasil} alt="Foto hasil dari perajin" judul="Foto hasil dari perajin" />
    </>
  )
}
