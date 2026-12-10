-- CreateEnum
CREATE TYPE "EstadoEntrega" AS ENUM ('PENDIENTE', 'COMPLETADA');

-- CreateTable
CREATE TABLE "Entrega" (
    "id" SERIAL NOT NULL,
    "ventaId" INTEGER NOT NULL,
    "nombreCliente" TEXT NOT NULL,
    "direccion" TEXT,
    "enlaceMaps" TEXT,
    "latitud" DOUBLE PRECISION,
    "longitud" DOUBLE PRECISION,
    "estado" "EstadoEntrega" NOT NULL DEFAULT 'PENDIENTE',
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaCompletada" TIMESTAMP(3),

    CONSTRAINT "Entrega_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Entrega_ventaId_key" ON "Entrega"("ventaId");

-- AddForeignKey
ALTER TABLE "Entrega" ADD CONSTRAINT "Entrega_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "Venta"("id") ON DELETE CASCADE ON UPDATE CASCADE;
