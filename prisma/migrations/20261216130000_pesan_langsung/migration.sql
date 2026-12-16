-- AlterTable
ALTER TABLE "Bengkel" ADD COLUMN "buka_order" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Desain" ADD COLUMN "harga_per_unit" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Penugasan" ADD COLUMN "foto_hasil" TEXT;

-- CreateTable
CREATE TABLE "PermintaanBahan" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "penugasan_id" INTEGER NOT NULL,
    "jenis_bahan" TEXT NOT NULL,
    "jumlah" REAL NOT NULL,
    "satuan" TEXT NOT NULL,
    "detail" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL,
    "pemasok_id" INTEGER,
    "catatan_admin" TEXT NOT NULL DEFAULT '',
    "dibuat" TEXT NOT NULL,
    CONSTRAINT "PermintaanBahan_penugasan_id_fkey" FOREIGN KEY ("penugasan_id") REFERENCES "Penugasan" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PermintaanBahan_pemasok_id_fkey" FOREIGN KEY ("pemasok_id") REFERENCES "Pemasok" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
