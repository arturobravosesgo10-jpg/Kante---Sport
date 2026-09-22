import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(
  process.env.SESSION_SECRET
);

type DatosSesion = {
  id: number;
  nombre: string;
  usuario: string;
  rol: string;
};

export async function crearSesion(datos: DatosSesion) {
  return await new SignJWT(datos)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret);
}

export async function verificarSesion(
  token: string
): Promise<DatosSesion | null> {
  try {
    const { payload } = await jwtVerify(token, secret);

    return {
      id: Number(payload.id),
      nombre: String(payload.nombre),
      usuario: String(payload.usuario),
      rol: String(payload.rol),
    };
  } catch {
    return null;
  }
}

export async function obtenerSesion(): Promise<DatosSesion | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) {
    return null;
  }

  return await verificarSesion(token);
}

export async function exigirAdministrador(): Promise<DatosSesion> {
  const sesion = await obtenerSesion();

  if (!sesion) {
    throw new Error("NO_AUTENTICADO");
  }

  if (sesion.rol !== "ADMINISTRADOR") {
    throw new Error("NO_AUTORIZADO");
  }

  return sesion;
}