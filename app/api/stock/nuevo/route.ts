import { prisma } from "@/lib/prisma";
import { exigirAdministrador } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const sesion = await exigirAdministrador();

    const datos = await request.json();

    const productoId = Number(datos.productoId);
    const talla = String(datos.talla).trim();
    const cantidad = Number(datos.cantidad);

    if (!productoId || !talla || !cantidad || cantidad <= 0) {
      return Response.json(
        { error: "Datos inválidos" },
        { status: 400 }
      );
    }

    const tallaExistente = await prisma.stock.findUnique({
      where: {
        productoId_talla: {
          productoId,
          talla,
        },
      },
    });

    if (tallaExistente) {
      return Response.json(
        { error: "Esta talla ya existe" },
        { status: 400 }
      );
    }

    const resultado = await prisma.$transaction(async (tx) => {
      const stock = await tx.stock.create({
        data: {
          productoId,
          talla,
          cantidad,
        },
      });

      await tx.movimientoInventario.create({
        data: {
          productoId,
          usuarioId: sesion.id,
          tipo: "ENTRADA",
          cantidad,
          stockAnterior: 0,
          stockActual: cantidad,
          talla,
          motivo: "Nueva talla / nuevo stock",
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
      { error: "Error al crear el nuevo stock" },
      { status: 500 }
    );
  }
}