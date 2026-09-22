import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const movimientos = await prisma.movimientoInventario.findMany({
      orderBy: {
        fecha: "desc",
      },
      include: {
        producto: true,
        usuario: {
          select: {
            id: true,
            nombre: true,
            usuario: true,
            rol: true,
            activo: true,
          },
        },
      },
    });

    return Response.json(movimientos);
  } catch (error) {
    console.error("Error al obtener movimientos:", error);

    return Response.json(
      {
        error: "Error al obtener los movimientos",
      },
      {
        status: 500,
      }
    );
  }
}