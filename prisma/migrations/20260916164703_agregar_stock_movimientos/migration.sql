-- AlterTable
ALTER TABLE "MovimientoInventario" ADD COLUMN     "stockActual" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "stockAnterior" INTEGER NOT NULL DEFAULT 0;
