'use client'
// Status bersama aplikasi di browser: pengguna yang sedang masuk, status offline,
// Simulasi Offline dan jumlah draf (Bagian 8.3, Bagian 13.2 aturan 9).
// Terhubung dengan:
//  - Memakai: lib/draf.js
//  - Dipakai oleh: app/admin/ (4 file), app/draf/ (1 file), app/ (1 file), app/login/ (1 file),
//      app/perajin/ (3 file), komponen/ (3 file)
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { daftarDraf } from '@/lib/draf.js'

const AppContext = createContext(null)

// Simulasi Offline tetap aktif setelah halaman dimuat ulang (TS-16).
const KUNCI_SIMULASI = 'kriyaekspor_simulasi_offline'

// Pembungkus seluruh aplikasi: menyimpan pengguna yang login, status offline, dan jumlah draf agar bisa dipakai semua halaman.
export function AppProvider({ children }) {
  const [pengguna, setPengguna] = useState(null)
  const [browserOffline, setBrowserOffline] = useState(false)
  const [simulasiOffline, setSimulasi] = useState(false)
  const [jumlahDraf, setJumlahDraf] = useState(0)

  useEffect(() => {
    // Mengecek apakah browser sedang online lalu menyimpan hasilnya di state.
    const perbarui = () => setBrowserOffline(!navigator.onLine)
    perbarui()
    try {
      setSimulasi(localStorage.getItem(KUNCI_SIMULASI) === 'ya')
    } catch {
      // localStorage tidak tersedia; Simulasi Offline mulai dari mati.
    }
    window.addEventListener('online', perbarui)
    window.addEventListener('offline', perbarui)
    return () => {
      window.removeEventListener('online', perbarui)
      window.removeEventListener('offline', perbarui)
    }
  }, [])

  // Menyalakan atau mematikan tombol Simulasi Offline dan mengingatnya di localStorage (dipakai saat demo tanpa harus mematikan wifi).
  const setSimulasiOffline = useCallback((aktif) => {
    setSimulasi(aktif)
    try {
      localStorage.setItem(KUNCI_SIMULASI, aktif ? 'ya' : 'tidak')
    } catch {
      // Tidak tersimpan; hanya berlaku sampai halaman dimuat ulang.
    }
  }, [])

  // Menghitung ulang jumlah draf offline milik pengguna yang login (angka pada tautan "Draf (n)").
  const segarkanDraf = useCallback(() => {
    setJumlahDraf(pengguna ? daftarDraf(pengguna.id).length : 0)
  }, [pengguna])

  useEffect(() => {
    segarkanDraf()
  }, [segarkanDraf])

  // Offline = browser tidak terhubung atau Simulasi Offline aktif (Bagian 8.3 langkah 1).
  const offline = browserOffline || simulasiOffline

  const nilai = useMemo(
    () => ({ pengguna, setPengguna, offline, simulasiOffline, setSimulasiOffline, jumlahDraf, segarkanDraf }),
    [pengguna, offline, simulasiOffline, setSimulasiOffline, jumlahDraf, segarkanDraf]
  )
  return <AppContext.Provider value={nilai}>{children}</AppContext.Provider>
}

// Pintasan bagi halaman untuk mengambil data bersama (pengguna, status offline, jumlah draf).
export function useApp() {
  return useContext(AppContext)
}
