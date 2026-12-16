-- CreateTable
CREATE TABLE "Pengguna" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "bengkel_id" INTEGER,
    "token_sesi" TEXT,
    CONSTRAINT "Pengguna_bengkel_id_fkey" FOREIGN KEY ("bengkel_id") REFERENCES "Bengkel" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Bengkel" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "pemilik" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "jenis_produk" TEXT NOT NULL,
    "no_hp" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL DEFAULT '',
    "kapasitas_per_bulan" INTEGER NOT NULL,
    "jumlah_pekerja" INTEGER NOT NULL,
    "terakhir_aktif" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Pemasok" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "status_dokumen" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Desain" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bengkel_id" INTEGER NOT NULL,
    "nama" TEXT NOT NULL,
    "jenis_produk" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "foto" TEXT NOT NULL,
    "dibuat" TEXT NOT NULL,
    CONSTRAINT "Desain_bengkel_id_fkey" FOREIGN KEY ("bengkel_id") REFERENCES "Bengkel" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Pesanan" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "eksportir_id" INTEGER NOT NULL,
    "desain_id" INTEGER,
    "nama_produk" TEXT NOT NULL,
    "jenis_produk" TEXT NOT NULL,
    "spesifikasi" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "harga_per_unit" INTEGER NOT NULL,
    "tenggat" TEXT NOT NULL,
    "tanggal_pesan" TEXT NOT NULL,
    "tanggal_kirim" TEXT,
    "keterangan_kirim" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Pesanan_eksportir_id_fkey" FOREIGN KEY ("eksportir_id") REFERENCES "Pengguna" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Pesanan_desain_id_fkey" FOREIGN KEY ("desain_id") REFERENCES "Desain" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Penugasan" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "pesanan_id" INTEGER NOT NULL,
    "bengkel_id" INTEGER NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "catatan" TEXT NOT NULL DEFAULT '',
    "batch_id" INTEGER,
    "harga_pokok_per_unit" INTEGER,
    "diperbarui" DATETIME NOT NULL,
    CONSTRAINT "Penugasan_pesanan_id_fkey" FOREIGN KEY ("pesanan_id") REFERENCES "Pesanan" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Penugasan_bengkel_id_fkey" FOREIGN KEY ("bengkel_id") REFERENCES "Bengkel" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Penugasan_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "Batch" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Batch" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bengkel_id" INTEGER NOT NULL,
    "pemasok_id" INTEGER NOT NULL,
    "jenis_bahan" TEXT NOT NULL,
    "volume" REAL NOT NULL,
    "satuan" TEXT NOT NULL,
    "tanggal_terima" TEXT NOT NULL,
    "no_dokumen" TEXT NOT NULL DEFAULT '',
    "foto_dokumen" TEXT,
    "status" TEXT NOT NULL,
    "catatan_verifikasi" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Batch_bengkel_id_fkey" FOREIGN KEY ("bengkel_id") REFERENCES "Bengkel" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Batch_pemasok_id_fkey" FOREIGN KEY ("pemasok_id") REFERENCES "Pemasok" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Inspeksi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "penugasan_id" INTEGER NOT NULL,
    "inspeksi_ke" INTEGER NOT NULL,
    "cek_ukuran" BOOLEAN NOT NULL,
    "cek_kadar_air" BOOLEAN NOT NULL,
    "cek_konstruksi" BOOLEAN NOT NULL,
    "cek_finishing" BOOLEAN NOT NULL,
    "cek_permukaan" BOOLEAN NOT NULL,
    "hasil" TEXT NOT NULL,
    "catatan" TEXT NOT NULL DEFAULT '',
    "foto" TEXT,
    "tanggal" TEXT NOT NULL,
    "petugas_id" INTEGER NOT NULL,
    CONSTRAINT "Inspeksi_penugasan_id_fkey" FOREIGN KEY ("penugasan_id") REFERENCES "Penugasan" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Inspeksi_petugas_id_fkey" FOREIGN KEY ("petugas_id") REFERENCES "Pengguna" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Pengguna_username_key" ON "Pengguna"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Pengguna_bengkel_id_key" ON "Pengguna"("bengkel_id");

-- CreateIndex
CREATE UNIQUE INDEX "Pengguna_token_sesi_key" ON "Pengguna"("token_sesi");
