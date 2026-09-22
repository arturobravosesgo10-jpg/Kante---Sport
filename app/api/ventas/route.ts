import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obtenerSesion } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    // ==========================================
    // VERIFICAR SESIÓN
    // ==========================================

    const sesion = await obtenerSesion();

    if (!sesion) {
      return NextResponse.json(
        {
          error: "No estás autenticado",
        },
        { status: 401 }
      );
    }

    // ==========================================
    // VERIFICAR QUE EL USUARIO SIGA ACTIVO
    // ==========================================

    const usuario = await prisma.usuario.findUnique({
      where: {
        id: sesion.id,
      },
    });

    if (!usuario || !usuario.activo) {
      return NextResponse.json(
        {
          error: "Tu usuario está inactivo",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const { productos } = body;

    // ==========================================
    // VALIDACIONES
    // ==========================================

    if (!productos || !Array.isArray(productos)) {
      return NextResponse.json(
        {
          error: "Los productos de la venta son obligatorios",
        },
        { status: 400 }
      );
    }

    if (productos.length === 0) {
      return NextResponse.json(
        {
          error: "El carrito está vacío",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // TRANSACCIÓN
    // ==========================================

    const resultado = await prisma.$transaction(
      async (tx) => {
        let total = 0;

        const detalles = [];

        // =====================================
        // RECORRER PRODUCTOS
        // =====================================

        for (const item of productos) {
          const productoId = Number(item.productoId);
          const cantidad = Number(item.cantidad);
          const talla = item.talla || null;

          // -------------------------------
          // VALIDAR PRODUCTO
          // -------------------------------

          if (!productoId || !Number.isInteger(productoId)) {
            throw new Error("Producto inválido");
          }

          // -------------------------------
          // VALIDAR CANTIDAD
          // -------------------------------

          if (
            !Number.isInteger(cantidad) ||
            cantidad <= 0
          ) {
            throw new Error("Cantidad inválida");
          }

          // -------------------------------
          // BUSCAR PRODUCTO
          // -------------------------------

          const producto =
            await tx.producto.findUnique({
              where: {
                id: productoId,
              },
            });

          if (!producto) {
            throw new Error(
              `Producto ${productoId} no encontrado`
            );
          }

          // -------------------------------
          // VERIFICAR PRODUCTO ACTIVO
          // -------------------------------

          if (producto.estado !== "ACTIVO") {
            throw new Error(
              `El producto ${producto.nombre} está inactivo`
            );
          }

          // -------------------------------
          // BUSCAR STOCK
          // -------------------------------

          const stock =
            await tx.stock.findUnique({
              where: {
                productoId_talla: {
                  productoId,
                  talla,
                },
              },
            });

          if (!stock) {
            throw new Error(
              `No existe stock para ${producto.nombre} - talla ${
                talla || "GENERAL"
              }`
            );
          }

          // -------------------------------
          // VERIFICAR STOCK
          // -------------------------------

          if (stock.cantidad < cantidad) {
            throw new Error(
              `Stock insuficiente para ${
                producto.nombre
              } - talla ${
                talla || "GENERAL"
              }. Disponible: ${stock.cantidad}`
            );
          }

          // -------------------------------
          // CALCULAR SUBTOTAL
          // -------------------------------

          const precio = Number(
            producto.precioVenta
          );

          const subtotal = precio * cantidad;

          total += subtotal;

          // -------------------------------
          // GUARDAR DETALLE
          // -------------------------------

          detalles.push({
            productoId,
            talla,
            cantidad,
            precio,
            subtotal,
          });

          // -------------------------------
          // CALCULAR STOCK
          // -------------------------------

          const stockAnterior = stock.cantidad;
          const stockActual =
            stockAnterior - cantidad;

          // -------------------------------
          // DESCONTAR STOCK
          // -------------------------------

          await tx.stock.update({
            where: {
              id: stock.id,
            },
            data: {
              cantidad: stockActual,
            },
          });

          // -------------------------------
          // MOVIMIENTO INVENTARIO
          // -------------------------------

          await tx.movimientoInventario.create({
            data: {
              productoId,
              usuarioId: sesion.id,
              tipo: "SALIDA",
              cantidad,
              stockAnterior,
              stockActual,
              talla,
              motivo: "Venta",
            },
          });
        }

        // =====================================
        // CREAR VENTA
        // =====================================

        const venta = await tx.venta.create({
          data: {
            usuarioId: sesion.id,
            total,
            estado: "COMPLETADA",
          },
        });

        // =====================================
        // CREAR DETALLES
        // =====================================

        for (const detalle of detalles) {
          await tx.detalleVenta.create({
            data: {
              ventaId: venta.id,
              productoId: detalle.productoId,
              talla: detalle.talla,
              cantidad: detalle.cantidad,
              precio: detalle.precio,
              subtotal: detalle.subtotal,
            },
          });
        }

        // =====================================
        // AUDITORÍA
        // =====================================

        await tx.auditoria.create({
          data: {
            usuarioId: sesion.id,
            accion: "CREAR_VENTA",
            descripcion:
              `Venta #${venta.id} registrada por un total de Bs. ${total.toFixed(
                2
              )}`,
          },
        });

        return venta;
      }
    );

    // ==========================================
    // RESPUESTA
    // ==========================================

    return NextResponse.json(
      {
        mensaje: "Venta registrada correctamente",
        ventaId: resultado.id,
        total: resultado.total,
      },
      {
        status: 201,
      }
    );
  } catch (error: any) {
    console.error(
      "Error al registrar venta:",
      error
    );

    return NextResponse.json(
      {
        error:
          error.message ||
          "Error al registrar la venta",
      },
      {
        status: 500,
      }
    );
  }
}