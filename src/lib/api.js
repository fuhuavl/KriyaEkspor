// panggilApi: satu-satunya cara halaman mengambil dan mengirim data (Bagian 13.2). Di browser.
// Selalu mengembalikan { ok, data, pesan, errors, status } tanpa melempar error.
// Terhubung dengan:
//  - Dipakai oleh: app/admin/ (7 file), app/draf/ (1 file), app/eksportir/ (6 file), app/login/ (1
//      file), app/ (1 file), app/perajin/ (6 file), komponen/ (2 file)

// Memanggil API server lewat fetch dan selalu mengembalikan objek hasil (tidak pernah melempar error).
// Jika koneksi gagal, status 0 dan pesan "Tidak bisa terhubung ke server".
export async function panggilApi(alamat, { metode = 'GET', data } = {}) {
  let respon
  try {
    respon = await fetch(alamat, {
      method: metode,
      headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: data === undefined ? undefined : JSON.stringify(data),
      credentials: 'same-origin',
      cache: 'no-store'
    })
  } catch {
    return { ok: false, status: 0, pesan: 'Tidak bisa terhubung ke server', errors: {} }
  }

  try {
    const isi = await respon.json()
    return { ok: Boolean(isi.ok), status: respon.status, data: isi.data, pesan: isi.pesan, errors: isi.errors || {} }
  } catch {
    return { ok: false, status: respon.status, pesan: 'Terjadi kesalahan di server. Coba lagi.', errors: {} }
  }
}
