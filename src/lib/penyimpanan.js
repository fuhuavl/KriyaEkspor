// Satu-satunya berkas yang membaca dan menulis localStorage (Bagian 13).
import { buatDataAwal, VERSI_DB } from '../data/dataAwal.js'
import { hariIni } from './tanggal.js'

const KUNCI_DB = 'kriyaekspor_db'
const KUNCI_DRAF = 'kriyaekspor_draf'
const KUNCI_SESI = 'kriyaekspor_sesi'

const PESAN_PENUH = 'Penyimpanan browser penuh. Hapus draf yang tidak perlu atau tekan Reset Data Demo.'
const PESAN_RUSAK = 'Data tidak terbaca dan sudah dikembalikan ke data awal'

// Pesan untuk halaman Login jika data rusak dan sudah dipulihkan.
let pesanPemulihan = null

// Menulis teks ke localStorage. Mengembalikan { ok } tanpa melempar error.
function tulis(kunci, nilai) {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai))
    return { ok: true, data: nilai }
  } catch (galat) {
    if (galat && galat.name === 'QuotaExceededError') {
      return { ok: false, pesan: PESAN_PENUH, errors: {} }
    }
    return { ok: false, pesan: 'Data gagal disimpan.', errors: {} }
  }
}

function dataAwalBaru() {
  return buatDataAwal(hariIni())
}

// Membaca seluruh data utama. Membuat data awal jika kosong, rusak atau versinya berbeda.
export function bacaDb() {
  const teks = localStorage.getItem(KUNCI_DB)
  if (teks === null) {
    const db = dataAwalBaru()
    tulis(KUNCI_DB, db)
    return db
  }
  try {
    const db = JSON.parse(teks)
    if (!db || db.versi !== VERSI_DB) throw new Error('versi berbeda')
    return db
  } catch {
    const db = dataAwalBaru()
    tulis(KUNCI_DB, db)
    localStorage.removeItem(KUNCI_SESI)
    pesanPemulihan = PESAN_RUSAK
    return db
  }
}

// Menyimpan seluruh data utama. Jika gagal, data lama tidak berubah.
export function simpanDb(db) {
  return tulis(KUNCI_DB, db)
}

// Mengganti seluruh data dengan data awal, menghapus semua draf dan sesi.
export function resetDataDemo() {
  localStorage.removeItem(KUNCI_DRAF)
  localStorage.removeItem(KUNCI_SESI)
  pesanPemulihan = null
  return tulis(KUNCI_DB, dataAwalBaru())
}

// Membaca larik draf. Draf yang rusak dianggap kosong.
export function bacaDraf() {
  try {
    const daftar = JSON.parse(localStorage.getItem(KUNCI_DRAF))
    return Array.isArray(daftar) ? daftar : []
  } catch {
    return []
  }
}

// Menyimpan seluruh larik draf.
export function simpanDaftarDraf(daftar) {
  return tulis(KUNCI_DRAF, daftar)
}

// --- Fungsi bantu sesi login ---

export function bacaSesi() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_SESI))
  } catch {
    return null
  }
}

export function simpanSesi(penggunaId) {
  return tulis(KUNCI_SESI, penggunaId)
}

export function hapusSesi() {
  localStorage.removeItem(KUNCI_SESI)
}

// --- Fungsi bantu pesan pemulihan data ---

export function ambilPesanPemulihan() {
  return pesanPemulihan
}

export function hapusPesanPemulihan() {
  pesanPemulihan = null
}
