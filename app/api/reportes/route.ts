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

    // Ejemplo: ?mes=2026-09
    const mes = searchParams.get("mes");

    if (!mes) {
      return NextResponse.json(
        { error: "Debes indicar el mes. Ejemplo: 2026-09" },
        { status: 400 }
      );
    }

    const [anio, numeroMes] = mes.split("-").map(Number);

    if (!anio || !numeroMes || numeroMes < 1 || numeroMes > 12) {
      return NextResponse.json(
        { error: "El formato del mes debe ser YYYY-MM" },
        { status: 400 }
      );
    }

    // Inicio del mes
    const fechaInicio = new Date(anio, numeroMes - 1, 1);

    // Inicio del siguiente mes
    const fechaFin = new Date(anio, numeroMes, 1);

    // --------------------------------------------------
    // 1. VENTAS DEL MES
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
    // 4. VENTAS POR SEMANA
    // --------------------------------------------------

    const semanas = [
      {
        semana: 1,
        ventas: 0,
        unidades: 0,
      },
      {
        semana: 2,
        ventas: 0,
        unidades: 0,
      },
      {
        semana: 3,
        ventas: 0,
        unidades: 0,
      },
      {
        semana: 4,
        ventas: 0,
        unidades: 0,
      },
      {
        semana: 5,
        ventas: 0,
        unidades: 0,
      },
    ];

    for (const venta of ventas) {
      const dia = venta.fecha.getDate();

      let semana: number;

      if (dia <= 7) {
        semana = 1;
      } else if (dia <= 14) {
        semana = 2;
      } else if (dia <= 21) {
        semana = 3;
      } else if (dia <= 28) {
        semana = 4;
      } else {
        semana = 5;
      }

      const indice = semana - 1;

      semanas[indice].ventas += Number(venta.total);

      for (const detalle of venta.detalles) {
        semanas[indice].unidades += detalle.cantidad;
      }
    }

    // --------------------------------------------------
    // 5. RESPUESTA
    // --------------------------------------------------

    return NextResponse.json({
      periodo: {
        mes,
        anio,
        numeroMes,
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

      ventasPorSemana: semanas,
    });
  } catch (error) {
    console.error("Error al generar reporte mensual:", error);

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
      { error: "No se pudo generar el reporte mensual" },
      { status: 500 }
    );
  }
}