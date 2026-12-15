
import { prisma } from "@/lib/prisma";
import { exigirAdministrador } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const sesion = await exigirAdministrador();

    const datos = await request.json();

    const productoId = Number(datos.productoId);
    const talla = String(datos.talla).trim();
    const accion = String(datos.accion);

    if (
      !Number.isInteger(productoId) ||
      productoId <= 0 ||
      !talla ||
      !["SUMAR", "RESTAR"].includes(accion)
    ) {
      return Response.json(
        { error: "Datos inválidos" },
        { status: 400 }
      );
    }

    const resultado = await prisma.$transaction(async (tx) => {
      const stockExistente = await tx.stock.findUnique({
        where: {
          productoId_talla: {
            productoId,
            talla,
          },
        },
      });

      if (!stockExistente) {
        throw new Error("TALLA_NO_EXISTE");
      }

      const stockAnterior = stockExistente.cantidad;
      const cantidad = 1;

      if (accion === "RESTAR" && stockAnterior < cantidad) {
        throw new Error("STOCK_INSUFICIENTE");
      }

      const stockActual =
        accion === "SUMAR"
          ? stockAnterior + cantidad
          : stockAnterior - cantidad;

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
          tipo: accion === "SUMAR" ? "ENTRADA" : "SALIDA",
          cantidad,
          stockAnterior,
          stockActual,
          talla,
          motivo:
            accion === "SUMAR"
              ? "Aumento de stock desde productos"
              : "Disminución de stock desde productos",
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

    if (error instanceof Error) {
      if (error.message === "NO_AUTENTICADO") {
        return Response.json(
          { error: "No estás autenticado" },
          { status: 401 }
        );
      }

      if (error.message === "NO_AUTORIZADO") {
        return Response.json(
          { error: "No tienes permiso para modificar el stock" },
          { status: 403 }
        );
      }

      if (error.message === "TALLA_NO_EXISTE") {
        return Response.json(
          { error: "La talla no existe" },
          { status: 404 }
        );
      }

      if (error.message === "STOCK_INSUFICIENTE") {
        return Response.json(
          { error: "No puedes disminuir más. El stock ya está en cero." },
          { status: 400 }
        );
      }
    }

    return Response.json(
      { error: "Error al modificar el stock" },
      { status: 500 }
    );
  }
}
