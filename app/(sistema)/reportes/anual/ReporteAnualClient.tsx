"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  IoPrintOutline,
  IoCalendarOutline,
} from "react-icons/io5";

type ReporteAnual = {
  periodo: {
    anio: number;
    fechaInicio: string;
    fechaFin: string;
  };

  resumen: {
    ventasTotales: number;
    costoProductos: number;
    gananciaBruta: number;
    unidadesVendidas: number;
    cantidadVentas: number;
  };

  productosMasVendidos: {
    productoId: number;
    nombre: string;
    codigo: string;
    categoria: string;
    unidades: number;
    ventas: number;
  }[];

  ventasPorCategoria: {
    categoria: string;
    unidades: number;
    ventas: number;
  }[];

  ventasPorMes: {
    mes: number;
    nombre: string;
    ventas: number;
    unidades: number;
  }[];
};

export default function ReporteAnual() {
  const anioActual = new Date().getFullYear();

  const [anio, setAnio] = useState(anioActual);
  const [reporte, setReporte] = useState<ReporteAnual | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const generarReporte = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await fetch(`/api/reportes/anual?anio=${anio}`);
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.error || "No se pudo generar el reporte");
      }

      setReporte(datos);
    } catch (error) {
      console.error(error);
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo generar el reporte"
      );
      setReporte(null);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    generarReporte();
  }, []);

  const formatearBs = (valor: number) => {
    return `Bs ${valor.toLocaleString("es-BO", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <main className="min-h-screen bg-gray-100">

      {/* ================================= */}
      {/* ENCABEZADO */}
      {/* ================================= */}
      <header className="bg-black text-white px-4 py-4 sm:px-6 sm:py-5 md:px-8 print:hidden">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h1 className="text-xl sm:text-2xl font-bold">
              Reportes
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm mt-0.5">
              Consulta y genera reportes de ventas.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Link
              href="/reportes"
              className="flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-300 px-4 py-2.5 sm:px-5 sm:py-3 rounded-lg hover:bg-gray-50 hover:border-green-500 hover:text-green-700 transition font-medium text-sm"
            >
              <IoCalendarOutline size={18} className="sm:w-5 sm:h-5" />
              Reporte mensual
            </Link>

            {reporte && (
              <button
                onClick={() => window.print()}
                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-lg font-medium transition text-sm"
              >
                <IoPrintOutline size={18} className="sm:w-5 sm:h-5" />
                Imprimir reporte
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ================================= */}
      {/* CONTENIDO */}
      {/* ================================= */}
      <section className="p-4 sm:p-6 md:p-8">

        {/* SELECTOR DE AÑO */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6 mb-4 sm:mb-6 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">

            <div className="flex-1 sm:flex-none">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Periodo
              </label>

              <div className="relative">
                <IoCalendarOutline
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />

                <select
                  value={anio}
                  onChange={(e) => setAnio(Number(e.target.value))}
                  className="w-full sm:w-auto pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 bg-white text-sm"
                >
                  {Array.from({ length: 6 }, (_, i) => anioActual - i).map(
                    (valor) => (
                      <option key={valor} value={valor}>
                        {valor}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <button
              onClick={generarReporte}
              disabled={cargando}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-medium transition text-sm"
            >
              {cargando ? "Generando..." : "Generar reporte"}
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-4 sm:mb-6 text-sm">
            {error}
          </div>
        )}

        {/* CARGANDO */}
        {cargando && !reporte && (
          <div className="bg-white rounded-xl p-8 sm:p-10 text-center text-gray-500 text-sm">
            Generando reporte anual...
          </div>
        )}

        {/* REPORTE */}
        {reporte && !cargando && !error && (
          <div id="reporte">

            {/* ENCABEZADO PARA IMPRESIÓN */}
            <div className="hidden print:block print-header">
              <div className="flex items-start justify-between border-b-2 border-green-600 pb-5">
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                    KANTE SPORT
                  </h1>
                  <p className="text-sm text-gray-500 mt-1">
                    Sistema de gestión
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                    REPORTE ANUAL
                  </p>
                  <p className="text-xl font-bold text-gray-900 mt-1">
                    Gestión {reporte.periodo.anio}
                  </p>
                </div>
              </div>
            </div>

            <div className="print-body space-y-4 sm:space-y-6 md:space-y-8">

              {/* ================================= */}
              {/* RESUMEN FINANCIERO */}
              {/* ================================= */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-gray-200">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 border-l-4 border-green-600 pl-3">
                    Resumen financiero
                  </h2>
                </div>

                {/* Cards móvil */}
                <div className="md:hidden divide-y">
                  {[
                    {
                      label: "Ventas totales",
                      value: formatearBs(reporte.resumen.ventasTotales),
                      highlight: false,
                    },
                    {
                      label: "Costo de productos vendidos",
                      value: formatearBs(reporte.resumen.costoProductos),
                      highlight: false,
                    },
                    {
                      label: "Ganancia bruta",
                      value: formatearBs(reporte.resumen.gananciaBruta),
                      highlight: true,
                    },
                    {
                      label: "Unidades vendidas",
                      value: reporte.resumen.unidadesVendidas,
                      highlight: false,
                    },
                    {
                      label: "Cantidad de ventas",
                      value: reporte.resumen.cantidadVentas,
                      highlight: false,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex justify-between items-center px-4 py-3.5"
                    >
                      <span
                        className={`text-sm ${
                          item.highlight
                            ? "font-semibold text-gray-900"
                            : "text-gray-600"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`text-sm font-semibold ${
                          item.highlight
                            ? "text-green-600 font-bold"
                            : "text-gray-900"
                        }`}
                      >
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Tabla desktop */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                          Concepto
                        </th>
                        <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">
                          Resultado
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-gray-100">
                        <td className="px-6 py-4 text-sm text-gray-700">
                          Ventas totales
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          {formatearBs(reporte.resumen.ventasTotales)}
                        </td>
                      </tr>
                      <tr className="border-t border-gray-100">
                        <td className="px-6 py-4 text-sm text-gray-700">
                          Costo de productos vendidos
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          {formatearBs(reporte.resumen.costoProductos)}
                        </td>
                      </tr>
                      <tr className="border-t border-gray-100">
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                          Ganancia bruta
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-green-600 text-right">
                          {formatearBs(reporte.resumen.gananciaBruta)}
                        </td>
                      </tr>
                      <tr className="border-t border-gray-100">
                        <td className="px-6 py-4 text-sm text-gray-700">
                          Unidades vendidas
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          {reporte.resumen.unidadesVendidas}
                        </td>
                      </tr>
                      <tr className="border-t border-gray-100">
                        <td className="px-6 py-4 text-sm text-gray-700">
                          Cantidad de ventas
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          {reporte.resumen.cantidadVentas}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* ================================= */}
              {/* PRODUCTOS VENDIDOS DEL AÑO */}
              {/* ================================= */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-gray-200">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 border-l-4 border-green-600 pl-3">
                    Productos vendidos del año
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Detalle de productos vendidos, ordenado por unidades.
                  </p>
                </div>

                {reporte.productosMasVendidos.length === 0 ? (
                  <div className="p-8 sm:p-10 text-center text-gray-500 text-sm">
                    No hay ventas en este año.
                  </div>
                ) : (
                  <>
                    {/* Cards móvil */}
                    <div className="md:hidden divide-y">
                      {reporte.productosMasVendidos.map((producto, index) => (
                        <div key={producto.productoId} className="p-4">
                          <div className="flex items-start gap-2 mb-2">
                            <span className="text-gray-400 text-sm font-medium shrink-0">
                              #{index + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900 text-sm leading-snug">
                                {producto.nombre}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {producto.codigo} · {producto.categoria}
                              </p>
                            </div>
                          </div>

                          <div className="flex justify-between items-center mt-3 text-sm">
                            <span className="text-gray-500">
                              {producto.unidades} unidades
                            </span>
                            <span className="font-bold text-green-600">
                              {formatearBs(producto.ventas)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tabla desktop */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                              #
                            </th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                              Producto
                            </th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                              Código
                            </th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                              Categoría
                            </th>
                            <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">
                              Unidades
                            </th>
                            <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">
                              Ventas
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {reporte.productosMasVendidos.map(
                            (producto, index) => (
                              <tr
                                key={producto.productoId}
                                className="border-t border-gray-100"
                              >
                                <td className="px-6 py-4 text-sm text-gray-500">
                                  {index + 1}
                                </td>
                                <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                                  {producto.nombre}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                  {producto.codigo}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600">
                                  {producto.categoria}
                                </td>
                                <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                                  {producto.unidades}
                                </td>
                                <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                                  {formatearBs(producto.ventas)}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>

              {/* ================================= */}
              {/* VENTAS POR MES */}
              {/* ================================= */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden print-chart-page">
                <div className="p-4 sm:p-6 border-b border-gray-200">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 border-l-4 border-green-600 pl-3">
                    Ventas por mes
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Ventas registradas durante el año.
                  </p>
                </div>

                <div className="p-4 sm:p-6">
                  {reporte.ventasPorMes.length === 0 ? (
                    <div className="py-8 text-center text-gray-500 text-sm">
                      No hay ventas registradas en este año.
                    </div>
                  ) : (
                    <div className="space-y-3 sm:space-y-4">
                      {reporte.ventasPorMes.map((mes) => {
                        const maxVentas = Math.max(
                          ...reporte.ventasPorMes.map((item) => item.ventas),
                          1
                        );

                        const porcentaje =
                          mes.ventas > 0
                            ? (mes.ventas / maxVentas) * 100
                            : 0;

                        return (
                          <div key={mes.mes} className="space-y-1.5">
                            {/* Fila superior: mes + valor */}
                            <div className="flex justify-between items-baseline gap-2">
                              <span className="text-sm font-semibold text-gray-700 shrink-0">
                                {mes.nombre}
                              </span>
                              <div className="text-right">
                                <span className="text-sm font-bold text-gray-900">
                                  {formatearBs(mes.ventas)}
                                </span>
                                <span className="text-xs text-gray-400 ml-2">
                                  · {mes.unidades}{" "}
                                  {mes.unidades === 1 ? "u" : "u"}
                                </span>
                              </div>
                            </div>

                            {/* Barra */}
                            <div className="h-6 sm:h-7 bg-gray-100 rounded-md overflow-hidden">
                              <div
                                className="h-full bg-green-600 rounded-md transition-all duration-500"
                                style={{
                                  width:
                                    mes.ventas > 0
                                      ? `${Math.max(porcentaje, 2)}%`
                                      : "0%",
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

            </div>

            {/* PIE DE PÁGINA PARA IMPRESIÓN */}
            <div className="hidden print:block print-footer">
              KANTE SPORT · Tienda física · Yapacaní, Santa Cruz, Bolivia
            </div>
          </div>
        )}
      </section>
    </main>
  );
}