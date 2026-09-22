import { prisma } from "@/lib/prisma";
import { exigirAdministrador } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const sesion = await exigirAdministrador();

    const datos = await request.json();

    const productoId = Number(datos.productoId);
    const talla = String(datos.talla).trim();
    const cantidadAgregar = Number(datos.cantidad);

    if (!productoId || !talla || !cantidadAgregar || cantidadAgregar <= 0) {
      return Response.json(
        { error: "Datos inválidos" },
        { status: 400 }
      );
    }

    const stockExistente = await prisma.stock.findUnique({
      where: {
        productoId_talla: {
          productoId,
          talla,
        },
      },
    });

    if (!stockExistente) {
      return Response.json(
        { error: "La talla no existe" },
        { status: 404 }
      );
    }

    const stockAnterior = stockExistente.cantidad;
    const stockActual = stockAnterior + cantidadAgregar;

    const resultado = await prisma.$transaction(async (tx) => {
      const stock = await tx.stock.update({
        where: {
          id: stockExistente.id,
        },
        data: {
          cantidad: stockActual,
        },
      });

      await tx.movimientoInventario.create({
        data: {
          productoId,
          usuarioId: sesion.id,
          tipo: "ENTRADA",
          cantidad: cantidadAgregar,
          stockAnterior,
          stockActual,
          talla,
          motivo: datos.motivo || "Agregado de stock",
        },
      });

      return stock;
    });

    return Response.json({
      correcto: true,
      stock: resultado,
    });

  } catch (error) {
    console.error(error);

    if (error instanceof Error && error.message === "NO_AUTENTICADO") {
      return Response.json(
        { error: "No estás autenticado" },
        { status: 401 }
      );
    }

    if (error instanceof Error && error.message === "NO_AUTORIZADO") {
      return Response.json(
        { error: "No tienes permiso para modificar el stock" },
        { status: 403 }
      );
    }

    return Response.json(
      { error: "Error al agregar stock" },
      { status: 500 }
    );
  }
}