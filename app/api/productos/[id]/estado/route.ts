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
    await exigirAdministrador();

    const { id } = await context.params;

    const productoId = Number(id);

    if (!productoId || isNaN(productoId)) {
      return NextResponse.json(
        {
          error: "ID de producto inválido",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const { estado } = body;

    if (estado !== "ACTIVO" && estado !== "INACTIVO") {
      return NextResponse.json(
        {
          error: "Estado inválido",
        },
        { status: 400 }
      );
    }

    const producto = await prisma.producto.findUnique({
      where: {
        id: productoId,
      },
    });

    if (!producto) {
      return NextResponse.json(
        {
          error: "Producto no encontrado",
        },
        { status: 404 }
      );
    }

    const productoActualizado =
      await prisma.producto.update({
        where: {
          id: productoId,
        },
        data: {
          estado,
        },
      });

    return NextResponse.json({
      mensaje:
        estado === "ACTIVO"
          ? "Producto activado correctamente"
          : "Producto desactivado correctamente",
      producto: productoActualizado,
    });
  } catch (error) {
    console.error(
      "Error al cambiar estado del producto:",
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
            "No tienes permisos para cambiar el estado del producto",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        error: "No se pudo cambiar el estado del producto",
      },
      { status: 500 }
    );
  }
}