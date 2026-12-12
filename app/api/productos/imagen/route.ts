
import { NextResponse } from "next/server";
import { exigirAdministrador } from "@/lib/auth";
import { cloudinary } from "@/lib/cloudinary";
import { Readable } from "stream";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    await exigirAdministrador();

    const formData = await request.formData();
    const archivo = formData.get("imagen");

    if (!(archivo instanceof File)) {
      return NextResponse.json(
        { error: "No se recibió ninguna imagen" },
        { status: 400 }
      );
    }

    if (!archivo.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "El archivo debe ser una imagen" },
        { status: 400 }
      );
    }

    if (archivo.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "La imagen no debe superar los 5 MB" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await archivo.arrayBuffer());

    const resultado = await new Promise<any>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "kante-sport/productos",
          resource_type: "image",
        },
        (error, resultado) => {
          if (error) {
            reject(error);
            return;
          }

          resolve(resultado);
        }
      );

      Readable.from(buffer).pipe(stream);
    });

    return NextResponse.json({
      correcto: true,
      imagen: resultado.secure_url,
      publicId: resultado.public_id,
    });
  } catch (error) {
    console.error("Error al subir imagen:", error);

    if (error instanceof Error && error.message === "NO_AUTENTICADO") {
      return NextResponse.json(
        { error: "No estás autenticado" },
        { status: 401 }
      );
    }

    if (error instanceof Error && error.message === "NO_AUTORIZADO") {
      return NextResponse.json(
        { error: "No tienes permisos para subir imágenes" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: "No se pudo subir la imagen" },
      { status: 500 }
    );
  }
}
