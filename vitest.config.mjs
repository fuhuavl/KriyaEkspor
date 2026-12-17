// Pengaturan Vitest (pengujian) untuk KriyaEkspor.
// Terhubung dengan:
//  - Dipakai oleh: perintah npm test (package.json)
//  - Menjalankan: semua berkas di tests/, dengan alias @ menunjuk ke src/

import { fileURLToPath } from 'node:url'

export default {
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'node' }
}
