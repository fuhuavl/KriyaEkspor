// Draf offline di localStorage browser (Bagian 11.4, kunci kriyaekspor_draf). Di browser.
// Tahap 1: hanya hapusSemuaDraf untuk Reset Data Demo. simpanDraf, daftarDraf,
// hapusDraf dan catatGagal ditambahkan di Tahap 5.

export const KUNCI_DRAF = 'kriyaekspor_draf'

// Menghapus semua draf di browser ini (dipakai Reset Data Demo, Bagian 8.2 langkah 7).
export function hapusSemuaDraf() {
  try {
    localStorage.removeItem(KUNCI_DRAF)
  } catch {
    // localStorage tidak tersedia; tidak ada draf yang perlu dihapus.
  }
}
