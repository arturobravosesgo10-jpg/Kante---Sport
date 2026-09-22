import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { exigirAdministrador } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    // ==========================================
    // SOLO ADMINISTRADOR
    // ==========================================
    await exigirAdministrador();

    const { searchParams } = new URL(request.url);

    const anio = Number(searchParams.get("anio"));

    if (!anio) {
      return NextResponse.json(
        { error: "Debes indicar el año. Ejemplo: 2026" },
        { status: 400 }
      );
    }

    // Inicio del año
    const fechaInicio = new Date(anio, 0, 1);

    // Inicio del siguiente año
    const fechaFin = new Date(anio + 1, 0, 1);

    // --------------------------------------------------
    // 1. VENTAS DEL AÑO
    // --------------------------------------------------

    const ventas = await prisma.venta.findMany({
      where: {
        estado: "COMPLETADA",
        fecha: {
          gte: fechaInicio,
          lt: fechaFin,
        },
      },
      include: {
        detalles: {
          include: {
            producto: true,
          },
        },
      },
      orderBy: {
        fecha: "asc",
      },
    });

    // --------------------------------------------------
    // 2. RESUMEN FINANCIERO
    // --------------------------------------------------

    let ventasTotales = 0;
    let costoProductos = 0;
    let unidadesVendidas = 0;

    for (const venta of ventas) {
      ventasTotales += Number(venta.total);

      for (const detalle of venta.detalles) {
        const precioCompra = Number(detalle.producto.precioCompra);

        costoProductos += precioCompra * detalle.cantidad;
        unidadesVendidas += detalle.cantidad;
      }
    }

    const gananciaBruta = ventasTotales - costoProductos;

    // --------------------------------------------------
    // 3. PRODUCTOS MÁS VENDIDOS
    // --------------------------------------------------

    const productosMap = new Map<
      number,
      {
        productoId: number;
        nombre: string;
        codigo: string;
        categoria: string;
        unidades: number;
        ventas: number;
      }
    >();

    for (const venta of ventas) {
      for (const detalle of venta.detalles) {
        const producto = detalle.producto;

        const existente = productosMap.get(producto.id);

        if (existente) {
          existente.unidades += detalle.cantidad;
          existente.ventas += Number(detalle.subtotal);
        } else {
          productosMap.set(producto.id, {
            productoId: producto.id,
            nombre: producto.nombre,
            codigo: producto.codigo,
            categoria: producto.categoria,
            unidades: detalle.cantidad,
            ventas: Number(detalle.subtotal),
          });
        }
      }
    }

    const productosMasVendidos = Array.from(productosMap.values())
      .sort((a, b) => {
        if (b.unidades !== a.unidades) {
          return b.unidades - a.unidades;
        }

        return b.ventas - a.ventas;
      });

    // --------------------------------------------------
    // 4. VENTAS POR CATEGORÍA
    // --------------------------------------------------

    const categoriasMap = new Map<
      string,
      {
        categoria: string;
        unidades: number;
        ventas: number;
      }
    >();

    for (const venta of ventas) {
      for (const detalle of venta.detalles) {
        const categoria = detalle.producto.categoria;

        const existente = categoriasMap.get(categoria);

        if (existente) {
          existente.unidades += detalle.cantidad;
          existente.ventas += Number(detalle.subtotal);
        } else {
          categoriasMap.set(categoria, {
            categoria,
            unidades: detalle.cantidad,
            ventas: Number(detalle.subtotal),
          });
        }
      }
    }

    const ventasPorCategoria = Array.from(categoriasMap.values()).sort(
      (a, b) => b.ventas - a.ventas
    );

    // --------------------------------------------------
    // 5. VENTAS POR MES
    // --------------------------------------------------

    const nombresMeses = [
      "Enero",
      "Febrero",
      "Marzo",
      "Abril",
      "Mayo",
      "Junio",
      "Julio",
      "Agosto",
      "Septiembre",
      "Octubre",
      "Noviembre",
      "Diciembre",
    ];

    const ventasPorMes = nombresMeses.map((nombre, indice) => ({
      mes: indice + 1,
      nombre,
      ventas: 0,
      unidades: 0,
    }));

    for (const venta of ventas) {
      const mes = venta.fecha.getMonth();
      const indice = mes;

      ventasPorMes[indice].ventas += Number(venta.total);

      for (const detalle of venta.detalles) {
        ventasPorMes[indice].unidades += detalle.cantidad;
      }
    }

    // --------------------------------------------------
    // 6. RESPUESTA
    // --------------------------------------------------

    return NextResponse.json({
      periodo: {
        anio,
        fechaInicio,
        fechaFin,
      },

      resumen: {
        ventasTotales,
        costoProductos,
        gananciaBruta,
        unidadesVendidas,
        cantidadVentas: ventas.length,
      },

      productosMasVendidos,

      ventasPorCategoria,

      ventasPorMes,
    });
  } catch (error) {
    console.error("Error al generar reporte anual:", error);

    // ==========================================
    // ERRORES DE AUTENTICACIÓN / AUTORIZACIÓN
    // ==========================================

    if (
      error instanceof Error &&
      error.message === "NO_AUTENTICADO"
    ) {
      return NextResponse.json(
        { error: "No estás autenticado" },
        { status: 401 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "NO_AUTORIZADO"
    ) {
      return NextResponse.json(
        { error: "No tienes permisos para consultar reportes" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: "No se pudo generar el reporte anual" },
      { status: 500 }
    );
  }
}