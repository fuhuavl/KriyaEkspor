# KriyaEkspor

Prototipe aplikasi web untuk konsorsium kerajinan ekspor: eksportir memesan langsung ke perajin (dari katalog atau custom), perajin menerima, menolak atau meminta bahan, admin meneruskan permintaan bahan ke pemasok dan menginspeksi mutu, lalu Dashboard MOV mengukur hasilnya. Dibangun dengan Next.js 14 (App Router), Prisma 5 dan SQLite satu berkas (`prisma/dev.db`).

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
| `npx prisma migrate dev` | Menerapkan migrasi baru ke `prisma/dev.db` (jalankan setelah menarik perubahan kode) |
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

## Urutan demo (sekitar 12 menit)

| Menit | Login sebagai | Yang ditunjukkan | Masalah yang dijawab |
| --- | --- | --- | --- |
| 0–1 | admin | Dashboard MOV: empat grafik (nilai awal, sekarang, target) | Keberhasilan diukur dari dampak, bukan jumlah fitur |
| 1–2 | jatimakmur | Profil Bengkel: tombol Tutup/Buka Order; Desain Saya dengan harga per unit | Kapasitas terlihat (open/close order), karya perajin terlihat pembeli |
| 2–4 | nusantara | Katalog Desain (foto, harga, open/close); Kriya Dewata close order tidak bisa dipesan; Pesan Desain Ini untuk Kursi Teras; Direktori Bengkel lalu Pesan Custom | Perajin mendapat pembeli baru; pesanan hanya ke bengkel yang sanggup |
| 4–5 | nusantara | Ubah pesanan baru (masih Menunggu konfirmasi); PSN-003 detail | Spesifikasi dan foto referensi jadi satu acuan; bisa diubah hanya sebelum diterima |
| 5–7 | ukirlestari | Pesanan Masuk PSN-003 (custom): pilih Terima tapi minta bahan, isi harga, jati 3 m³, lalu Tambah jenis bahan: mahoni 1 m³ | Keputusan perajin: terima, minta bahan, atau tolak dengan alasan. Pesanan custom lalu menunggu eksportir menyetujui harga (nusantara: Setujui Harga) sebelum perajin bisa upload foto dan tandai selesai |
| 7–8 | admin | Permintaan Bahan: teruskan ke UD Jati Lestari | Admin mengarahkan perajin ke pemasok yang sesuai |
| 8–9 | ukirlestari | Bahan Sudah Diterima; nyalakan Simulasi Offline; Tandai Selesai Produksi dengan foto (draf); matikan offline; Kirim Semua | Tetap bekerja tanpa internet |
| 9–11 | admin | Inspeksi PSN-002 (Rotan Sejahtera): lihat foto hasil, satu butir Tidak sesuai + catatan | Standar mutu sama untuk semua bengkel |
| 11–12 | rotansejahtera | PSN-002 Perlu perbaikan: lihat catatan, unggah foto baru, Tandai Selesai; admin inspeksi ulang Lolos; perajin Tandai Sudah Dikirim; di halaman admin statusnya Kirim; eksportir (nusantara) klik Barang Diterima, pesanan pindah ke Riwayat | Alur perbaikan, pengiriman dan penutupan pesanan |
| 12 | admin | Dashboard MOV berubah; Unduh Data JSON; opsional Prisma Studio (Pesanan, Penugasan, PermintaanBahan, Inspeksi) | Data aplikasi menjadi alat ukur MOV |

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
