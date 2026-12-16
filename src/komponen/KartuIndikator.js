// Kartu angka MOV: nilai saat ini, baseline, target dan label tercapai (Bagian 8.15, Bagian 10.4).
import { formatPersen } from '@/lib/format.js'

// Persentase "50,0%"; hari "35,0 hari"; null "Belum ada data".
function formatNilai(angka, satuan) {
  if (angka === null || angka === undefined) return 'Belum ada data'
  if (satuan === 'hari') return `${Number(angka).toFixed(1).replace('.', ',')} hari`
  return formatPersen(angka)
}

// Kartu satu indikator MOV: nilai sekarang, baseline, target, dan label Tercapai atau Belum tercapai.
export default function KartuIndikator({ indikator }) {
  const { nama, nilai, satuan, baseline, target, tercapai, arah } = indikator
  return (
    <section className="kotak kartu-indikator">
      <h2>{nama}</h2>
      <span className="angka-besar">{formatNilai(nilai, satuan)}</span>
      <dl className="data-ringkas">
        <dt>Baseline</dt>
        <dd>{formatNilai(baseline, satuan)}</dd>
        <dt>Target</dt>
        <dd>
          {arah === 'turun' ? '≤ ' : '≥ '}
          {formatNilai(target, satuan)}
        </dd>
      </dl>
      <span className={tercapai ? 'label label-hijau' : 'label label-abu'}>{tercapai ? 'Tercapai' : 'Belum tercapai'}</span>
    </section>
  )
}
