// Kerangka HTML seluruh aplikasi dan AppProvider. Tanpa font online (NFR-10).
// Terhubung dengan:
//  - Memakai: app/globals.css (tampilan seluruh aplikasi), konteks/AppContext.js (AppProvider)
//  - Membungkus: semua halaman di src/app/ (login, admin, perajin, eksportir, draf)
import './globals.css'
import { AppProvider } from '@/konteks/AppContext.js'

export const metadata = {
  title: 'KriyaEkspor'
}

// Kerangka HTML untuk semua halaman, dibungkus AppProvider supaya data bersama tersedia di mana-mana.
export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  )
}
