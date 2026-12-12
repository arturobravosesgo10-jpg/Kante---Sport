import { prisma } from "@/lib/prisma";
import { crearSesion } from "@/lib/auth";
import bcrypt from "bcryptjs";


export async function POST(request: Request) {
  try {
    const { usuario, password } = await request.json();

    if (!usuario || !password) {
      return Response.json(
        { error: "Usuario y contraseña son obligatorios" },
        { status: 400 }
      );
    }

    const usuarioEncontrado = await prisma.usuario.findUnique({
      where: { usuario },
    });

    if (!usuarioEncontrado) {
      return Response.json(
        { error: "Usuario o contraseña incorrectos" },
        { status: 401 }
      );
    }

    if (!usuarioEncontrado.activo) {
      return Response.json(
        { error: "Este usuario está desactivado" },
        { status: 403 }
      );
    }

    const passwordCorrecta = await bcrypt.compare(
      password,
      usuarioEncontrado.password
    );

    if (!passwordCorrecta) {
      return Response.json(
        { error: "Usuario o contraseña incorrectos" },
        { status: 401 }
      );
    }

    const token = await crearSesion({
      id: usuarioEncontrado.id,
      nombre: usuarioEncontrado.nombre,
      usuario: usuarioEncontrado.usuario,
      rol: usuarioEncontrado.rol,
    });

    const respuesta = Response.json({
      correcto: true,
      usuario: {
        id: usuarioEncontrado.id,
        nombre: usuarioEncontrado.nombre,
        usuario: usuarioEncontrado.usuario,
        rol: usuarioEncontrado.rol,
      },
    });

    respuesta.headers.append(
      "Set-Cookie",
      `session=${token}; HttpOnly; Path=/; Max-Age=28800; SameSite=Lax`
    );

    return respuesta;
    
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}