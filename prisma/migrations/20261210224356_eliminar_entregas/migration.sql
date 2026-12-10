/*
  Warnings:

  - You are about to drop the `Entrega` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Entrega" DROP CONSTRAINT "Entrega_ventaId_fkey";

-- DropTable
DROP TABLE "Entrega";

-- DropEnum
DROP TYPE "EstadoEntrega";
