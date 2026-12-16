'use client'
// Status bersama aplikasi di browser. Tahap 1: pengguna yang sedang masuk.
// offline, simulasiOffline, jumlahDraf dan segarkanDraf ditambahkan di Tahap 5.
import { createContext, useContext, useMemo, useState } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [pengguna, setPengguna] = useState(null)
  const nilai = useMemo(() => ({ pengguna, setPengguna }), [pengguna])
  return <AppContext.Provider value={nilai}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
