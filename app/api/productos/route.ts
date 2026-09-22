import { prisma } from "@/lib/prisma";
import {
  exigirAdministrador,
  obtenerSesion,
} from "@/lib/auth";

// ==========================================
// CREAR PRODUCTO
// SOLO ADMINISTRADOR
// ==========================================
export async function POST(request: Request) {
  try {
    const sesion = await exigirAdministrador();

    const datos = await request.json();

    const producto = await prisma.$transaction(async (tx) => {
      // Crear producto
      const nuevoProducto = await tx.producto.create({
        data: {
          codigo: datos.codigo,
          nombre: datos.nombre,
          marca: datos.marca || null,
          categoria: datos.categoria,
          descripcion: datos.descripcion || null,
          precioCompra: Number(datos.precioCompra),
          precioVenta: Number(datos.precioVenta),
        },
      });

      // Crear stock inicial
      if (Array.isArray(datos.tallas) && datos.tallas.length > 0) {
        await tx.stock.createMany({
          data: datos.tallas.map(
            (item: { talla: string; cantidad: number }) => ({
              productoId: nuevoProducto.id,
              talla: item.talla,
              cantidad: Number(item.cantidad),
            })
          ),
      });

        // Registrar movimientos iniciales
        for (const item of datos.tallas) {
          await tx.movimientoInventario.create({
            data: {
              productoId: nuevoProducto.id,
              usuarioId: sesion.id,
              tipo: "ENTRADA",
              cantidad: Number(item.cantidad),
              stockAnterior: 0,
              stockActual: Number(item.cantidad),
              talla: item.talla,
              motivo: datos.motivo || "Stock inicial del producto",
            },
          });
        }
      }

      return nuevoProducto;
    });

    return Response.json({
      correcto: true,
      producto,
    });
  } catch (error) {
    console.error(error);

    if (error instanceof Error && error.message === "NO_AUTENTICADO") {
      return Response.json(
        { error: "No estás autenticado" },
        { status: 401 }
      );
    }

    if (error instanceof Error && error.message === "NO_AUTORIZADO") {
      return Response.json(
        { error: "No tienes permisos para crear productos" },
        { status: 403 }
      );
    }

    return Response.json(
      { error: "Error al guardar el producto" },
      { status: 500 }
    );
  }
}


// ==========================================
// OBTENER PRODUCTOS
// ADMINISTRADOR Y VENDEDOR
// ==========================================
export async function GET() {
  try {
    const sesion = await obtenerSesion();

    if (!sesion) {
      return Response.json(
        { error: "No estás autenticado" },
        { status: 401 }
      );
    }

    const productos = await prisma.producto.findMany({
      orderBy: {
        id: "desc",
      },
      include: {
        stocks: true,
      },
    });

    return Response.json(productos);
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "Error al obtener los productos" },
      { status: 500 }
    );
  }
}


// ==========================================
// EDITAR PRODUCTO
// SOLO ADMINISTRADOR
//
// IMPORTANTE:
// ESTE ENDPOINT NO MODIFICA STOCK
// ==========================================
export async function PUT(request: Request) {
  try {
    await exigirAdministrador();

    const datos = await request.json();

    const productoId = Number(datos.id);

    if (!productoId) {
      return Response.json(
        { error: "ID de producto inválido" },
        { status: 400 }
      );
    }

    const producto = await prisma.producto.update({
      where: {
        id: productoId,
      },
      data: {
        codigo: datos.codigo,
        nombre: datos.nombre,
        marca: datos.marca || null,
        categoria: datos.categoria,
        descripcion: datos.descripcion || null,
        precioCompra: Number(datos.precioCompra),
        precioVenta: Number(datos.precioVenta),
      },
    });

    return Response.json({
      correcto: true,
      producto,
    });
  } catch (error) {
    console.error(error);

    if (error instanceof Error && error.message === "NO_AUTENTICADO") {
      return Response.json(
        { error: "No estás autenticado" },
        { status: 401 }
      );
    }

    if (error instanceof Error && error.message === "NO_AUTORIZADO") {
      return Response.json(
        { error: "No tienes permisos para modificar productos" },
        { status: 403 }
      );
    }

    return Response.json(
      { error: "Error al actualizar el producto" },
      { status: 500 }
    );
  }
}