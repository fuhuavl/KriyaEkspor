// Status bersama aplikasi. Tahap 1: pengguna dan segarkan.
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { penggunaAktif } from '../logika/auth.js'

const AppContext = createContext(null)

export function PenyediaApp({ children }) {
  const [pengguna, setPengguna] = useState(() => penggunaAktif())

  // Dipanggil setelah simpan berhasil agar semua halaman membaca data terbaru.
  const segarkan = useCallback(() => {
    setPengguna(penggunaAktif())
  }, [])

  const nilai = useMemo(() => ({ pengguna, segarkan }), [pengguna, segarkan])

  return <AppContext.Provider value={nilai}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
