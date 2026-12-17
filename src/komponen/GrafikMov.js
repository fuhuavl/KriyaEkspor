// Grafik batang satu indikator MOV: nilai awal (baseline), nilai sekarang dan target.
// Dibuat dengan CSS biasa agar bisa dipakai tanpa internet (tanpa pustaka grafik).
// Terhubung dengan:
//  - Memakai: lib/format.js
//  - Dipakai oleh: app/admin/page.js
import { formatPersen } from '@/lib/format.js'

// Persentase "50,0%"; hari "35,0 hari"; null "Belum ada data".
function formatNilai(angka, satuan) {
  if (angka === null || angka === undefined) return 'Belum ada data'
  if (satuan === 'hari') return `${Number(angka).toFixed(1).replace('.', ',')} hari`
  return formatPersen(angka)
}

// Satu kartu: judul, tiga batang mendatar, dan label Tercapai/Belum tercapai.
export default function GrafikMov({ indikator }) {
  const { nama, nilai, satuan, baseline, target, tercapai, arah } = indikator
  const skala = Math.max(satuan === '%' ? 100 : 0, baseline, target, nilai ?? 0) || 1
  const baris = [
    { label: 'Nilai awal', angka: baseline, kelas: 'batang-awal' },
    { label: 'Sekarang', angka: nilai, kelas: 'batang-sekarang' },
    { label: arah === 'turun' ? 'Target (≤)' : 'Target (≥)', angka: target, kelas: 'batang-target' }
  ]
  return (
    <section className="kotak kartu-indikator">
      <h2>{nama}</h2>
      <div className="grafik-mov" role="img" aria-label={`${nama}: awal ${formatNilai(baseline, satuan)}, sekarang ${formatNilai(nilai, satuan)}, target ${formatNilai(target, satuan)}`}>
        {baris.map((isi) => (
          <div key={isi.label} className="baris-grafik">
            <span className="label-grafik">{isi.label}</span>
            <span className="jalur-grafik">
              <span className={`batang ${isi.kelas}`} style={{ width: `${isi.angka === null ? 0 : (isi.angka / skala) * 100}%` }} />
            </span>
            <span className="angka-grafik">{formatNilai(isi.angka, satuan)}</span>
          </div>
        ))}
      </div>
      <p className="catatan">{arah === 'turun' ? 'Makin kecil makin baik.' : 'Makin besar makin baik.'}</p>
      <span className={tercapai ? 'label label-hijau' : 'label label-abu'}>{tercapai ? 'Tercapai' : 'Belum tercapai'}</span>
    </section>
  )
}
