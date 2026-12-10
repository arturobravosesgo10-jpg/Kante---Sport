
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const ventas = await prisma.venta.findMany({
      orderBy: {
        fecha: "desc",
      },

      include: {
        usuario: {
          select: {
            id: true,
            nombre: true,
            usuario: true,
          },
        },

        detalles: {
          include: {
            producto: {
              select: {
                id: true,
                codigo: true,
                nombre: true,
                marca: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(ventas);

  } catch (error) {
    console.error(
      "Error al obtener historial de ventas:",
      error
    );

    return NextResponse.json(
      {
        error:
          "No se pudo obtener el historial de ventas",
      },
      {
        status: 500,
      }
    );
  }
}
