import { obtenerSesion } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  IoCubeOutline,
  IoCartOutline,
  IoPeopleOutline,
} from "react-icons/io5";

export default async function Home() {
  const sesion = await obtenerSesion();

  if (!sesion) {
    redirect("/login");
  }

  // ==========================================
  // FECHAS
  // ==========================================

  const ahora = new Date();

  const inicioHoy = new Date(ahora);
  inicioHoy.setHours(0, 0, 0, 0);

  const inicio7Dias = new Date(ahora);
  inicio7Dias.setDate(inicio7Dias.getDate() - 6);
  inicio7Dias.setHours(0, 0, 0, 0);

  // ==========================================
  // VENTAS DE HOY
  // ==========================================

  const ventasHoy = await prisma.venta.aggregate({
    where: {
      estado: "COMPLETADA",
      fecha: {
        gte: inicioHoy,
      },
    },
    _sum: {
      total: true,
    },
  });

  // ==========================================
  // TOTAL DE PRODUCTOS ACTIVOS
  // ==========================================

  const totalProductos = await prisma.producto.count({
    where: {
      estado: "ACTIVO",
    },
  });

  // ==========================================
  // STOCK DISPONIBLE
  // ==========================================

  const stockDisponible = await prisma.stock.aggregate({
    where: {
      producto: {
        estado: "ACTIVO",
      },
    },
    _sum: {
      cantidad: true,
    },
  });

  // ==========================================
  // TOTAL DE USUARIOS ACTIVOS
  // ==========================================

  const totalUsuarios = await prisma.usuario.count({
    where: {
      activo: true,
    },
  });

  // ==========================================
  // VENTAS RECIENTES
  // ==========================================

  const ventasRecientes = await prisma.venta.findMany({
    where: {
      estado: "COMPLETADA",
    },
    orderBy: {
      fecha: "desc",
    },
    take: 5,
    include: {
      usuario: {
        select: {
          nombre: true,
        },
      },
      detalles: {
        include: {
          producto: {
            select: {
              nombre: true,
            },
          },
        },
      },
    },
  });

  // ==========================================
  // STOCK BAJO
  // ==========================================

  const stocks = await prisma.stock.findMany({
    where: {
      producto: {
        estado: "ACTIVO",
      },
    },
    include: {
      producto: {
        select: {
          nombre: true,
          codigo: true,
        },
      },
    },
    orderBy: {
      cantidad: "asc",
    },
  });

  const productosPocoStock = stocks
    .filter((stock) => stock.cantidad <= stock.minimo)
    .slice(0, 5);

  // ==========================================
  // VENTAS DE LOS ÚLTIMOS 7 DÍAS
  // ==========================================

  const ventasUltimos7Dias = await prisma.venta.findMany({
    where: {
      estado: "COMPLETADA",
      fecha: {
        gte: inicio7Dias,
      },
    },
    orderBy: {
      fecha: "asc",
    },
    select: {
      fecha: true,
      total: true,
    },
  });

  // ==========================================
  // PREPARAR DATOS DEL GRÁFICO
  // ==========================================

  const datosGrafico = [];

  for (let i = 0; i < 7; i++) {
    const fecha = new Date(inicio7Dias);
    fecha.setDate(fecha.getDate() + i);

    const siguienteDia = new Date(fecha);
    siguienteDia.setDate(siguienteDia.getDate() + 1);

    const ventasDelDia = ventasUltimos7Dias.filter((venta) => {
      return (
        new Date(venta.fecha) >= fecha &&
        new Date(venta.fecha) < siguienteDia
      );
    });

    const total = ventasDelDia.reduce(
      (suma, venta) => suma + Number(venta.total),
      0
    );

    datosGrafico.push({
      fecha: fecha.toLocaleDateString("es-BO", {
        weekday: "short",
        day: "numeric",
      }),
      total,
    });
  }

  const maxVentaGrafico = Math.max(
    ...datosGrafico.map((dia) => dia.total),
    1
  );

  return (
    <div className="min-h-screen bg-gray-100">

      {/* ==========================================
          BARRA SUPERIOR
      ========================================== */}
      <header className="h-auto sm:h-20 bg-white border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-4 sm:px-6 sm:py-0 md:px-8">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            Panel principal
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Resumen de Kante Sport
          </p>
        </div>

        <div className="sm:text-right">
          <p className="font-semibold text-gray-800 text-sm sm:text-base">
            {sesion.nombre}
          </p>
          <p className="text-xs sm:text-sm text-gray-500">
            {sesion.rol}
          </p>
        </div>
      </header>

      {/* ==========================================
          CONTENIDO
      ========================================== */}
      <div className="p-4 sm:p-6 md:p-8">

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1 sm:mb-2">
          Bienvenido a Kante Sport
        </h1>

        <p className="text-sm sm:text-base text-gray-500 mb-6 sm:mb-8">
          Aquí podrás controlar productos, inventario y ventas.
        </p>

        {/* ==========================================
            TARJETAS
        ========================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">

          {/* VENTAS DE HOY */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500">
                  Ventas de hoy
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1 sm:mt-2 truncate">
                  Bs {Number(ventasHoy._sum.total ?? 0).toFixed(2)}
                </p>
              </div>
              <div className="bg-green-100 p-2.5 sm:p-3 rounded-lg shrink-0">
                <IoCartOutline
                  size={24}
                  className="text-green-600 sm:w-7 sm:h-7"
                />
              </div>
            </div>
          </div>

          {/* PRODUCTOS */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500">
                  Productos
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1 sm:mt-2">
                  {totalProductos}
                </p>
              </div>
              <div className="bg-green-100 p-2.5 sm:p-3 rounded-lg shrink-0">
                <IoCubeOutline
                  size={24}
                  className="text-green-600 sm:w-7 sm:h-7"
                />
              </div>
            </div>
          </div>

          {/* STOCK */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500">
                  Stock disponible
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1 sm:mt-2">
                  {stockDisponible._sum.cantidad ?? 0}
                </p>
              </div>
              <div className="bg-green-100 p-2.5 sm:p-3 rounded-lg shrink-0">
                <IoCubeOutline
                  size={24}
                  className="text-green-600 sm:w-7 sm:h-7"
                />
              </div>
            </div>
          </div>

          {/* USUARIOS */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500">
                  Usuarios
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1 sm:mt-2">
                  {totalUsuarios}
                </p>
              </div>
              <div className="bg-green-100 p-2.5 sm:p-3 rounded-lg shrink-0">
                <IoPeopleOutline
                  size={24}
                  className="text-green-600 sm:w-7 sm:h-7"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ==========================================
            VENTAS RECIENTES + POCO STOCK
        ========================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-6 sm:mt-8">

          {/* VENTAS RECIENTES */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800">
              Ventas recientes
            </h3>

            <div className="mt-3 sm:mt-4 space-y-3 sm:space-y-4">
              {ventasRecientes.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Todavía no existen ventas registradas.
                </p>
              ) : (
                ventasRecientes.map((venta) => {
                  const cantidadProductos = venta.detalles.reduce(
                    (total, detalle) => total + detalle.cantidad,
                    0
                  );

                  return (
                    <div
                      key={venta.id}
                      className="flex items-start sm:items-center justify-between gap-3 border-b pb-3 sm:pb-4 last:border-b-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 text-sm sm:text-base">
                          Venta #{venta.id}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-500">
                          {venta.usuario.nombre}
                        </p>
                        <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
                          {new Date(venta.fecha).toLocaleString("es-BO")}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-semibold text-green-600 text-sm sm:text-base">
                          Bs {Number(venta.total).toFixed(2)}
                        </p>
                        <p className="text-[11px] sm:text-xs text-gray-500">
                          {cantidadProductos}{" "}
                          {cantidadProductos === 1
                            ? "producto"
                            : "productos"}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* POCO STOCK */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800">
              Productos con poco stock
            </h3>

            <div className="mt-3 sm:mt-4 space-y-3 sm:space-y-4">
              {productosPocoStock.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No hay productos con poco stock.
                </p>
              ) : (
                productosPocoStock.map((stock) => (
                  <div
                    key={stock.id}
                    className="flex items-start sm:items-center justify-between gap-3 border-b pb-3 sm:pb-4 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800 text-sm sm:text-base leading-snug">
                        {stock.producto.nombre}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-500">
                        Código: {stock.producto.codigo}
                      </p>
                      <p className="text-[11px] sm:text-xs text-gray-400">
                        Talla: {stock.talla || "GENERAL"}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className={`font-bold text-sm sm:text-base ${
                          stock.cantidad === 0
                            ? "text-red-600"
                            : "text-orange-500"
                        }`}
                      >
                        {stock.cantidad} u.
                      </p>
                      <p className="text-[11px] sm:text-xs text-gray-500">
                        Mín: {stock.minimo}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* ==========================================
            GRÁFICO DE VENTAS
        ========================================== */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border mt-4 sm:mt-6">
          <div className="mb-4 sm:mb-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800">
              Ventas de los últimos 7 días
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Resumen de ventas completadas.
            </p>
          </div>

          {ventasUltimos7Dias.length === 0 ? (
            <div className="h-40 sm:h-56 flex items-center justify-center text-gray-500 text-sm text-center px-4">
              No existen ventas registradas en los últimos 7 días.
            </div>
          ) : (
            <div className="h-48 sm:h-56 md:h-64 flex items-end gap-1.5 sm:gap-3 md:gap-4">
              {datosGrafico.map((dia) => {
                const porcentaje =
                  dia.total > 0
                    ? (dia.total / maxVentaGrafico) * 100
                    : 0;

                return (
                  <div
                    key={dia.fecha}
                    className="flex-1 h-full flex flex-col justify-end items-center gap-1 sm:gap-2 min-w-0"
                  >
                    <div className="text-[9px] sm:text-[10px] md:text-xs font-semibold text-gray-600 text-center leading-tight px-0.5">
                      Bs {dia.total.toFixed(0)}
                    </div>

                    <div className="w-full h-32 sm:h-40 md:h-48 flex items-end">
                      <div
                        className="w-full bg-green-500 rounded-t-md sm:rounded-t-lg transition-all duration-500"
                        style={{
                          height:
                            dia.total > 0
                              ? `${Math.max(porcentaje, 5)}%`
                              : "0%",
                        }}
                      />
                    </div>

                    <div className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 capitalize text-center leading-tight">
                      {dia.fecha}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}