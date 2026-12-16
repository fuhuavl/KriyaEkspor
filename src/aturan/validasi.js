// Fungsi validasi per form (Bagian 14). Setiap fungsi mengembalikan objek errors,
// kosong jika semua isian valid. Dipakai di browser dan di server (API).
// Tahap 1: validasi login. Fungsi form lain ditambahkan di tahap berikutnya.

// Membuang spasi di awal dan akhir teks (Bagian 14.1 aturan 1).
export function rapikan(nilai) {
  return typeof nilai === 'string' ? nilai.trim() : nilai
}

// Form Login: username dan password wajib diisi.
export function validasiLogin(data) {
  const errors = {}
  if (!rapikan(data.username)) errors.username = 'Username wajib diisi'
  if (!rapikan(data.password)) errors.password = 'Password wajib diisi'
  return errors
}
