# KriyaEkspor

Prototipe aplikasi web untuk konsorsium kerajinan ekspor: pembagian pesanan ke bengkel, status produksi, bukti asal bahan, inspeksi mutu, pengiriman, dan Dashboard MOV. Dibangun dengan Next.js 14 (App Router), Prisma 5 dan SQLite satu berkas (`prisma/dev.db`).

## Prasyarat

| Kebutuhan | Cara memeriksa |
| --- | --- |
| Node.js 20 LTS atau 22 LTS | Jalankan `node -v`; hasilnya v20.x atau v22.x |
| npm | Jalankan `npm -v`; tampil nomor versi |
| Google Chrome atau Microsoft Edge terbaru | Buka menu Tentang di browser |
| Visual Studio Code | Terpasang dan bisa membuka folder |
| Internet | Hanya saat `npm install` (Prisma mengunduh mesin database); tidak diperlukan saat demo |

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm install` | Memasang semua paket (sekali, saat ada internet) |
| `npx prisma migrate dev --name awal` | Membuat `prisma/dev.db`, tabel, dan data awal |
| `npm run db:reset` | Mengosongkan database dan mengisi ulang data awal |
| `npm test` | Menjalankan uji otomatis aturan bisnis |
| `npm run dev` | Menjalankan aplikasi untuk pengembangan |
| `npm run build` lalu `npm start` | Menjalankan aplikasi untuk demo (paling stabil) |
| `npm run db:studio` | Membuka Prisma Studio untuk melihat isi tabel |

## Akun demo

Password semua akun: `demo123`.

| Username | Role |
| --- | --- |
| admin | Admin Konsorsium |
| jatimakmur, ukirlestari, rotansejahtera, kriyadewata | Perajin |
| nusantara, balicraft | Eksportir |

## Menjalankan untuk demo

1. Buka terminal di folder `kriyaekspor` dan jalankan `npm install` (cukup sekali, saat ada internet).
2. Jika `prisma/dev.db` belum ada, jalankan `npx prisma migrate dev --name awal`. Jika sudah ada, `npm run db:reset` mengosongkan dan mengisi ulang data awal.
3. Jalankan `npm test` dan pastikan semua uji lulus.
4. Untuk pengembangan: `npm run dev`, lalu buka `http://localhost:3000`.
5. Untuk demo yang paling stabil: `npm run build`, lalu `npm start`, lalu buka `http://localhost:3000`.
6. Sebelum presentasi, tekan Reset Data Demo di halaman Login.
7. Opsional, untuk menunjukkan isi tabel: buka terminal kedua dan jalankan `npm run db:studio`, lalu buka `http://localhost:5555`.
8. Opsional, untuk membuka dari HP: jalankan `npm start -- -H 0.0.0.0`, cari alamat IP laptop (`ipconfig` di Windows), lalu buka `http://<IP-laptop>:3000` di HP yang tersambung ke Wi-Fi yang sama. Izinkan Node.js di firewall Windows jika diminta.
9. Siapkan satu foto JPG di laptop untuk diunggah saat demo.

## Urutan demo (sekitar 13 menit)

| Menit | Login sebagai | Yang ditunjukkan | Poin yang dijelaskan |
| --- | --- | --- | --- |
| 0–1 | admin | Dashboard MOV dengan nilai awal | Aplikasi dibuat untuk mencapai MOV, bukan sekadar fitur |
| 1–3 | nusantara | Direktori Bengkel, Katalog Desain tanpa gambar, detail PSN-003 | Transparansi untuk eksportir tanpa membuka harga pokok dan desain |
| 3–4 | admin | Bagi PSN-003: 12 ke Jati Makmur, 8 ke Ukir Lestari; tunjukkan penolakan jika melebihi kapasitas | Pembagian sesuai kapasitas (masalah M1) |
| 4–7 | jatimakmur | Detail penugasan dengan watermark desain; nyalakan Simulasi Offline; catat batch dengan foto sebagai draf; ubah status ke Potong sebagai draf; matikan offline; Kirim Semua; isi harga pokok; buka Margin | Offline, bukti asal bahan, privasi harga pokok |
| 7–9 | admin | Verifikasi BCH-003 Valid; inspeksi PNG-003 dengan satu butir Tidak sesuai dan foto | Bukti asal dan inspeksi seragam |
| 9–10 | rotansejahtera | PNG-003 Perlu perbaikan, ubah ke Selesai produksi | Alur perbaikan |
| 10–11 | admin | Inspeksi ke-2 Lolos; Pengiriman PSN-002 | Konsolidasi pengiriman |
| 11–12 | admin | Dashboard MOV berubah; Unduh Data JSON | Data aplikasi menjadi alat ukur MOV |
| 12–13 | — | Prisma Studio: tabel Penugasan, Batch dan Inspeksi | Data benar-benar tersimpan di database |

## Masalah umum dan solusinya

| Masalah | Solusi |
| --- | --- |
| `node` atau `npm` tidak dikenal | Pasang Node.js LTS, tutup lalu buka lagi terminal |
| Error "table does not exist" atau data kosong | Jalankan `npx prisma migrate dev --name awal` atau `npm run db:reset` |
| Error "@prisma/client did not initialize yet" | Jalankan `npx prisma generate`, lalu jalankan ulang server |
| Setelah mengubah `schema.prisma` aplikasi error | Jalankan `npx prisma migrate dev` agar tabel ikut berubah |
| `seed.js` gagal dengan error "Cannot find package '@/...'" | Ganti impor alias di `dataAwal.js` dan berkas yang diimpornya menjadi impor relatif dengan ekstensi `.js` |
| Port 3000 sudah dipakai | Tutup terminal lama yang masih menjalankan aplikasi, atau jalankan `npm run dev -- -p 3001` |
| Halaman putih atau pesan "Terjadi kesalahan" | Baca error di terminal server dan console browser (F12) |
| HP tidak bisa membuka aplikasi | Pastikan satu Wi-Fi, server dijalankan dengan `-H 0.0.0.0`, dan Node.js diizinkan di firewall |
| Data terlihat aneh setelah banyak uji | Tekan Reset Data Demo di halaman Login |
| Muncul "Penyimpanan browser penuh" | Kirim atau hapus draf lama di halaman Draf |
| Offline tidak terdeteksi saat Wi-Fi dimatikan | Pakai tombol Simulasi Offline; hasilnya sama |
