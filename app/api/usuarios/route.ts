import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { exigirAdministrador } from "@/lib/auth";

export async function GET() {
  try {
    await exigirAdministrador();

    const usuarios = await prisma.usuario.findMany({
      orderBy: {
        id: "asc",
      },
      select: {
        id: true,
        nombre: true,
        usuario: true,
        rol: true,
        activo: true,
        creadoEn: true,
        actualizadoEn: true,
      },
    });

    return NextResponse.json(usuarios);
  } catch (error) {
    console.error("Error al obtener usuarios:", error);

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
          error: "No tienes permisos para administrar usuarios",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        error: "No se pudieron obtener los usuarios",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await exigirAdministrador();

    const body = await request.json();

    const {
      nombre,
      usuario,
      password,
      rol,
    } = body;

    if (!nombre?.trim()) {
      return NextResponse.json(
        {
          error: "El nombre es obligatorio",
        },
        { status: 400 }
      );
    }

    if (!usuario?.trim()) {
      return NextResponse.json(
        {
          error: "El usuario es obligatorio",
        },
        { status: 400 }
      );
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        {
          error:
            "La contraseña debe tener al menos 6 caracteres",
        },
        { status: 400 }
      );
    }

    if (
      rol !== "ADMINISTRADOR" &&
      rol !== "VENDEDOR"
    ) {
      return NextResponse.json(
        {
          error: "Rol inválido",
        },
        { status: 400 }
      );
    }

    const usuarioExistente =
      await prisma.usuario.findUnique({
        where: {
          usuario: usuario.trim(),
        },
      });

    if (usuarioExistente) {
      return NextResponse.json(
        {
          error: "Ese nombre de usuario ya existe",
        },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(
      password,
      10
    );

    const nuevoUsuario =
      await prisma.usuario.create({
        data: {
          nombre: nombre.trim(),
          usuario: usuario.trim(),
          password: passwordHash,
          rol,
        },
        select: {
          id: true,
          nombre: true,
          usuario: true,
          rol: true,
          activo: true,
          creadoEn: true,
        },
      });

    return NextResponse.json(
      nuevoUsuario,
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al crear usuario:", error);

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
          error: "No tienes permisos para crear usuarios",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        error: "No se pudo crear el usuario",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    await exigirAdministrador();

    const body = await request.json();

    const {
      id,
      nombre,
      usuario,
      password,
      rol,
    } = body;

    const usuarioId = Number(id);

    if (!usuarioId || isNaN(usuarioId)) {
      return NextResponse.json(
        {
          error: "ID de usuario inválido",
        },
        { status: 400 }
      );
    }

    if (!nombre?.trim()) {
      return NextResponse.json(
        {
          error: "El nombre es obligatorio",
        },
        { status: 400 }
      );
    }

    if (!usuario?.trim()) {
      return NextResponse.json(
        {
          error: "El usuario es obligatorio",
        },
        { status: 400 }
      );
    }

    if (
      rol !== "ADMINISTRADOR" &&
      rol !== "VENDEDOR"
    ) {
      return NextResponse.json(
        {
          error: "Rol inválido",
        },
        { status: 400 }
      );
    }

    const usuarioActual =
      await prisma.usuario.findUnique({
        where: {
          id: usuarioId,
        },
      });

    if (!usuarioActual) {
      return NextResponse.json(
        {
          error: "Usuario no encontrado",
        },
        { status: 404 }
      );
    }

    const usuarioDuplicado =
      await prisma.usuario.findFirst({
        where: {
          usuario: usuario.trim(),
          NOT: {
            id: usuarioId,
          },
        },
      });

    if (usuarioDuplicado) {
      return NextResponse.json(
        {
          error: "Ese nombre de usuario ya existe",
        },
        { status: 400 }
      );
    }

    const datosActualizar: any = {
      nombre: nombre.trim(),
      usuario: usuario.trim(),
      rol,
    };

    if (password) {
      if (password.length < 6) {
        return NextResponse.json(
          {
            error:
              "La contraseña debe tener al menos 6 caracteres",
          },
          { status: 400 }
        );
      }

      datosActualizar.password =
        await bcrypt.hash(password, 10);
    }

    const usuarioActualizado =
      await prisma.usuario.update({
        where: {
          id: usuarioId,
        },
        data: datosActualizar,
        select: {
          id: true,
          nombre: true,
          usuario: true,
          rol: true,
          activo: true,
          actualizadoEn: true,
        },
      });

    return NextResponse.json(
      usuarioActualizado
    );
  } catch (error) {
    console.error(
      "Error al actualizar usuario:",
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
            "No tienes permisos para modificar usuarios",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        error: "No se pudo actualizar el usuario",
      },
      { status: 500 }
    );
  }
}