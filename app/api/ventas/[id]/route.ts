import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { exigirAdministrador } from "@/lib/auth";

export async function PUT(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    // ==========================================
    // SOLO ADMINISTRADOR
    // ==========================================

    const sesion = await exigirAdministrador();

    const { id } = await context.params;

    const ventaId = Number(id);

    if (!ventaId || isNaN(ventaId)) {
      return NextResponse.json(
        {
          error: "ID de venta inválido",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // BUSCAR VENTA
    // ==========================================

    const venta = await prisma.venta.findUnique({
      where: {
        id: ventaId,
      },
      include: {
        detalles: true,
      },
    });

    if (!venta) {
      return NextResponse.json(
        {
          error: "Venta no encontrada",
        },
        { status: 404 }
      );
    }

    // ==========================================
    // VERIFICAR ESTADO
    // ==========================================

    if (venta.estado === "ANULADA") {
      return NextResponse.json(
        {
          error: "La venta ya está anulada",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // TRANSACCIÓN
    // ==========================================

    await prisma.$transaction(async (tx) => {
      // =================================
      // DEVOLVER PRODUCTOS AL STOCK
      // =================================

      for (const detalle of venta.detalles) {
        const tallaStock = detalle.talla ?? "GENERAL";

        // =================================
        // BUSCAR STOCK
        // =================================

        const stock = await tx.stock.findUnique({
          where: {
            productoId_talla: {
              productoId: detalle.productoId,
              talla: tallaStock,
            },
          },
        });

        if (!stock) {
          throw new Error(
            `No se encontró stock para el producto ${
              detalle.productoId
            } talla ${
              detalle.talla || "GENERAL"
            }`
          );
        }

        // =================================
        // CALCULAR STOCK
        // =================================

        const stockAnterior = stock.cantidad;
        const stockActual =
          stockAnterior + detalle.cantidad;

        // =================================
        // DEVOLVER PRODUCTOS AL STOCK
        // =================================

        await tx.stock.update({
          where: {
            id: stock.id,
          },
          data: {
            cantidad: stockActual,
          },
        });

        // =================================
        // REGISTRAR MOVIMIENTO
        // =================================

        await tx.movimientoInventario.create({
          data: {
            productoId: detalle.productoId,
            usuarioId: sesion.id,
            tipo: "ENTRADA",
            cantidad: detalle.cantidad,
            stockAnterior,
            stockActual,
            talla: tallaStock,
            motivo: `Devolución por anulación de venta #${venta.id}`,
          },
        });
      }

      // =================================
      // CAMBIAR ESTADO DE LA VENTA
      // =================================

      await tx.venta.update({
        where: {
          id: venta.id,
        },
        data: {
          estado: "ANULADA",
        },
      });

      // =================================
      // AUDITORÍA
      // =================================

      await tx.auditoria.create({
        data: {
          usuarioId: sesion.id,
          accion: "ANULAR_VENTA",
          descripcion:
            `Se anuló la venta #${venta.id} por Bs. ${venta.total}`,
        },
      });
    });

    // ==========================================
    // RESPUESTA
    // ==========================================

    return NextResponse.json({
      mensaje: "Venta anulada correctamente",
      ventaId: venta.id,
    });
  } catch (error) {
    console.error(
      "Error al anular venta:",
      error
    );

    // ==========================================
    // ERRORES DE AUTENTICACIÓN Y PERMISOS
    // ==========================================

    if (
      error instanceof Error &&
      error.message === "NO_AUTENTICADO"
    ) {
      return NextResponse.json(
        {
          error: "No estás autenticado",
        },
        { status: 401 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "NO_AUTORIZADO"
    ) {
      return NextResponse.json(
        {
          error:
            "No tienes permisos para anular ventas",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo anular la venta",
      },
      { status: 500 }
    );
  }
}