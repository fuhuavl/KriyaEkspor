// Draf offline di localStorage browser (Bagian 8.3 dan 11.4, kunci kriyaekspor_draf). Di browser.
// Setiap draf: { id, pengguna_id, jenis, data, dibuat, pesan_gagal }.
// Terhubung dengan:
//  - API yang dipanggil: /api/inspeksi, /api/penugasan/[id]/aksi
//  - Dipakai oleh: app/admin/ (1 file), app/draf/ (1 file), app/login/ (1 file), app/perajin/ (1
//      file), konteks/ (1 file), tests/ (1 file)

export const KUNCI_DRAF = 'kriyaekspor_draf'

export const NAMA_JENIS_DRAF = {
  aksi_pesanan: 'Ubah status pesanan',
  inspeksi: 'Inspeksi mutu'
}

const PESAN_PENUH = 'Penyimpanan browser penuh. Kirim atau hapus draf lama.'

// Semua draf di browser ini (milik semua pengguna). Isi rusak dianggap kosong.
function bacaSemua() {
  try {
    const isi = JSON.parse(localStorage.getItem(KUNCI_DRAF) || '[]')
    return Array.isArray(isi) ? isi : []
  } catch {
    return []
  }
}

// Menulis semua draf; melempar error jika localStorage penuh.
function tulisSemua(daftar) {
  localStorage.setItem(KUNCI_DRAF, JSON.stringify(daftar))
}

// Menyimpan draf baru. Mengembalikan { ok: true, draf } atau { ok: false, pesan }.
export function simpanDraf(penggunaId, jenis, data) {
  const semua = bacaSemua()
  let waktu = Date.now()
  while (semua.some((draf) => draf.id === `DRF-${waktu}`)) waktu += 1
  const draf = { id: `DRF-${waktu}`, pengguna_id: penggunaId, jenis, data, dibuat: new Date().toISOString(), pesan_gagal: null }
  try {
    tulisSemua([...semua, draf])
  } catch {
    return { ok: false, pesan: PESAN_PENUH }
  }
  return { ok: true, draf }
}

// Draf milik satu pengguna, dari yang paling lama.
export function daftarDraf(penggunaId) {
  return bacaSemua()
    .filter((draf) => draf.pengguna_id === penggunaId)
    .sort((a, b) => a.dibuat.localeCompare(b.dibuat) || a.id.localeCompare(b.id))
}

// Menghapus satu draf berdasarkan id.
export function hapusDraf(id) {
  try {
    tulisSemua(bacaSemua().filter((draf) => draf.id !== id))
  } catch {
    // Menulis daftar yang lebih kecil tidak akan memenuhi penyimpanan.
  }
}

// Mencatat alasan gagal kirim pada draf (Bagian 8.3 langkah 7).
export function catatGagal(id, pesan) {
  try {
    tulisSemua(bacaSemua().map((draf) => (draf.id === id ? { ...draf, pesan_gagal: pesan } : draf)))
  } catch {
    // Pesan gagal tidak tersimpan, draf tetap ada.
  }
}

// Menghapus semua draf di browser ini (dipakai Reset Data Demo, Bagian 8.2 langkah 7).
export function hapusSemuaDraf() {
  try {
    localStorage.removeItem(KUNCI_DRAF)
  } catch {
    // localStorage tidak tersedia; tidak ada draf yang perlu dihapus.
  }
}

// API yang sama dengan form aslinya (Bagian 8.3 langkah 7).
export function tujuanDraf(draf) {
  if (draf.jenis === 'aksi_pesanan') {
    const { penugasan_id, ...data } = draf.data
    return { alamat: `/api/penugasan/${penugasan_id}/aksi`, metode: 'PUT', data }
  }
  return { alamat: '/api/inspeksi', metode: 'POST', data: draf.data }
}
