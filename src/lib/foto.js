// kompresFoto: memperkecil foto di browser sebelum dikirim (Bagian 14.3, asumsi A16).
// Lebar maksimal 800 px, JPEG kualitas 0,6, hasil berupa data URL. Di browser.
// Terhubung dengan:
//  - Dipakai oleh: komponen/InputFoto.js

const JENIS_BOLEH = ['image/jpeg', 'image/png', 'image/webp']
const UKURAN_MAKS = 10 * 1024 * 1024
const LEBAR_MAKS = 800

// Membaca berkas foto menjadi objek Image agar bisa digambar ke canvas untuk dikompres.
function bacaGambar(berkas) {
  return new Promise((selesai, gagal) => {
    const alamat = URL.createObjectURL(berkas)
    const gambar = new Image()
    gambar.onload = () => {
      URL.revokeObjectURL(alamat)
      selesai(gambar)
    }
    gambar.onerror = () => {
      URL.revokeObjectURL(alamat)
      gagal(new Error('Foto tidak bisa dibaca. Coba foto lain.'))
    }
    gambar.src = alamat
  })
}

// Mengembalikan data URL JPEG, atau melempar Error berisi pesan untuk pengguna.
export async function kompresFoto(berkas) {
  if (!berkas || !JENIS_BOLEH.includes(berkas.type)) {
    throw new Error('Berkas harus berupa foto JPG, PNG atau WEBP')
  }
  if (berkas.size > UKURAN_MAKS) throw new Error('Ukuran foto maksimal 10 MB')
  try {
    const gambar = await bacaGambar(berkas)
    const skala = Math.min(1, LEBAR_MAKS / gambar.naturalWidth)
    const kanvas = document.createElement('canvas')
    kanvas.width = Math.max(1, Math.round(gambar.naturalWidth * skala))
    kanvas.height = Math.max(1, Math.round(gambar.naturalHeight * skala))
    const konteks = kanvas.getContext('2d')
    konteks.fillStyle = '#ffffff'
    konteks.fillRect(0, 0, kanvas.width, kanvas.height)
    konteks.drawImage(gambar, 0, 0, kanvas.width, kanvas.height)
    return kanvas.toDataURL('image/jpeg', 0.6)
  } catch {
    throw new Error('Foto tidak bisa dibaca. Coba foto lain.')
  }
}
