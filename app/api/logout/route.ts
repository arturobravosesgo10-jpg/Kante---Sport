import { NextResponse } from "next/server";

export async function POST() {
  const respuesta = NextResponse.json({
    correcto: true,
  });

  respuesta.cookies.set("session", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
    sameSite: "lax",
  });

  return respuesta;
}