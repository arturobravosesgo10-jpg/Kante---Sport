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
    const sesion = await exigirAdministrador();

    const { id } = await context.params;
    const usuarioId = Number(id);

    if (!usuarioId || isNaN(usuarioId)) {
      return NextResponse.json(
        {
          error: "ID de usuario inválido",
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { activo } = body;

    if (typeof activo !== "boolean") {
      return NextResponse.json(
        {
          error: "El estado debe ser verdadero o falso",
        },
        { status: 400 }
      );
    }

    // No permitir que el administrador se desactive a sí mismo
    if (usuarioId === sesion.id && !activo) {
      return NextResponse.json(
        {
          error: "No puedes desactivar tu propio usuario",
        },
        { status: 400 }
      );
    }

    const usuario = await prisma.usuario.findUnique({
      where: {
        id: usuarioId,
      },
    });

    if (!usuario) {
      return NextResponse.json(
        {
          error: "Usuario no encontrado",
        },
        { status: 404 }
      );
    }

    const usuarioActualizado =
      await prisma.usuario.update({
        where: {
          id: usuarioId,
        },
        data: {
          activo,
        },
        select: {
          id: true,
          nombre: true,
          usuario: true,
          rol: true,
          activo: true,
        },
      });

    return NextResponse.json({
      mensaje: activo
        ? "Usuario activado correctamente"
        : "Usuario desactivado correctamente",
      usuario: usuarioActualizado,
    });
  } catch (error) {
    console.error(
      "Error al cambiar estado del usuario:",
      error
    );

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
            "No tienes permisos para administrar usuarios",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        error: "No se pudo cambiar el estado del usuario",
      },
      { status: 500 }
    );
  }
}