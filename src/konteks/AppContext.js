'use client'
// Status bersama aplikasi di browser: pengguna yang sedang masuk, status offline,
// Simulasi Offline dan jumlah draf (Bagian 8.3, Bagian 13.2 aturan 9).
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { daftarDraf } from '@/lib/draf.js'

const AppContext = createContext(null)

// Simulasi Offline tetap aktif setelah halaman dimuat ulang (TS-16).
const KUNCI_SIMULASI = 'kriyaekspor_simulasi_offline'

export function AppProvider({ children }) {
  const [pengguna, setPengguna] = useState(null)
  const [browserOffline, setBrowserOffline] = useState(false)
  const [simulasiOffline, setSimulasi] = useState(false)
  const [jumlahDraf, setJumlahDraf] = useState(0)

  useEffect(() => {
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

  const setSimulasiOffline = useCallback((aktif) => {
    setSimulasi(aktif)
    try {
      localStorage.setItem(KUNCI_SIMULASI, aktif ? 'ya' : 'tidak')
    } catch {
      // Tidak tersimpan; hanya berlaku sampai halaman dimuat ulang.
    }
  }, [])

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

export function useApp() {
  return useContext(AppContext)
}
