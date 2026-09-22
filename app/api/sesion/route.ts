import { NextResponse } from "next/server";
import { obtenerSesion } from "@/lib/auth";

export async function GET() {
  try {
    const sesion = await obtenerSesion();

    if (!sesion) {
      return NextResponse.json(
        { error: "No estás autenticado" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      id: sesion.id,
      nombre: sesion.nombre,
      usuario: sesion.usuario,
      rol: sesion.rol,
    });
  } catch (error) {
    console.error("Error al obtener sesión:", error);

    return NextResponse.json(
      { error: "No se pudo obtener la sesión" },
      { status: 500 }
    );
  }
}