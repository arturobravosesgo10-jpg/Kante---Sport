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

      {/* ENCABEZADO */}
      <header className="bg-black text-white px-8 py-5 print:hidden">
        <div className="flex items-center justify-between">

            <div>
                <h1 className="text-2xl font-bold">
                Reportes
                </h1>

                <p className="text-gray-400 text-sm">
                Consulta y genera reportes de ventas.
                </p>
            </div>

            <div className="flex items-center gap-3">

                <Link
                    href="/reportes"
                    className="flex items-center gap-2 bg-white text-gray-700 border border-gray-300 px-5 py-3 rounded-lg hover:bg-gray-50 hover:border-green-500 hover:text-green-700 transition font-medium"
                >
                    <IoCalendarOutline size={20} />
                    Reporte mensual
                </Link>

                {reporte && (
                    <button
                        onClick={() => window.print()}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-5 py-3 rounded-lg font-medium transition"
                    >
                        <IoPrintOutline size={20} />
                        Imprimir reporte
                    </button>
                )}

            </div>

        </div>
      </header>

      {/* CONTENIDO */}
      <section className="p-8">

        {/* SELECTOR DE AÑO */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6 print:hidden">

          <div className="flex items-end gap-4">

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Periodo
              </label>

              <div className="relative">

                <IoCalendarOutline
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={20}
                />

                <select
                  value={anio}
                  onChange={(e) => setAnio(Number(e.target.value))}
                  className="pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 bg-white"
                >
                  {Array.from(
                    { length: 6 },
                    (_, i) => anioActual - i
                  ).map((valor) => (
                    <option key={valor} value={valor}>
                      {valor}
                    </option>
                  ))}
                </select>

              </div>
            </div>

            <button
              onClick={generarReporte}
              disabled={cargando}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-medium transition"
            >

              {cargando ? "Generando..." : "Generar reporte"}
            </button>

          </div>

        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {/* CARGANDO */}
        {cargando && !reporte && (
          <div className="bg-white rounded-xl p-10 text-center text-gray-500">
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
            

        <div className="print-body">

            {/* RESUMEN FINANCIERO */}
            <section className="bg-white rounded-xl border border-gray-200 shadow-sm mb-8 p-6">

            <h2 className="text-xl font-bold text-gray-900 mb-4 border-l-4 border-green-600 pl-3">
                Resumen financiero
            </h2>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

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

                    {/* VENTAS TOTALES */}
                    <tr className="border-t border-gray-100">

                    <td className="px-6 py-4 text-sm text-gray-700">
                        Ventas totales
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                        Bs. {reporte.resumen.ventasTotales.toFixed(2)}
                    </td>

                    </tr>

                    {/* COSTO */}
                    <tr className="border-t border-gray-100">

                    <td className="px-6 py-4 text-sm text-gray-700">
                        Costo de productos vendidos
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                        Bs. {reporte.resumen.costoProductos.toFixed(2)}
                    </td>

                    </tr>

                    {/* GANANCIA */}
                    <tr className="border-t border-gray-100">

                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        Ganancia bruta
                    </td>

                    <td className="px-6 py-4 text-sm font-bold text-green-600 text-right">
                        Bs. {reporte.resumen.gananciaBruta.toFixed(2)}
                    </td>

                    </tr>

                    {/* UNIDADES */}
                    <tr className="border-t border-gray-100">

                    <td className="px-6 py-4 text-sm text-gray-700">
                        Unidades vendidas
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                        {reporte.resumen.unidadesVendidas}
                    </td>

                    </tr>

                    {/* CANTIDAD DE VENTAS */}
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

          {/* PRODUCTOS VENDIDOS DEL AÑO */}
            <section className="bg-white rounded-xl border border-gray-200 shadow-sm mb-8">

              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 border-l-4 border-green-600 pl-3">
                  Productos vendidos del año
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Detalle de productos vendidos, ordenado por unidades.
                </p>
              </div>

              {reporte.productosMasVendidos.length === 0 ? (

                <div className="p-10 text-center text-gray-500">
                  No hay ventas en este mes.
                </div>

              ) : (

                <div className="overflow-x-auto">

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

              )}

            </section>

            {/* VENTAS POR MES */}
            <section className="bg-white rounded-xl border border-gray-200 shadow-sm print-chart-page">

            <div className="p-6 border-b border-gray-200">

                <h2 className="text-xl font-bold text-gray-900 border-l-4 border-green-600 pl-3">
                Ventas por mes
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                Ventas registradas durante el año.
                </p>

            </div>

            <div className="p-6">

                {reporte.ventasPorMes.length === 0 ? (
                <div className="p-10 text-center text-gray-500">
                    No hay ventas registradas en este año.
                </div>
                ) : (
                <div className="space-y-4">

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
                        <div
                        key={mes.mes}
                        className="grid grid-cols-[100px_1fr_140px] items-center gap-4"
                        >

                        {/* MES */}
                        <div className="text-sm font-semibold text-gray-700">
                            {mes.nombre}
                        </div>

                        {/* BARRA */}
                        <div className="h-8 bg-gray-100 rounded-md overflow-hidden">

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

                        {/* VALOR */}
                        <div className="text-right">

                            <div className="text-sm font-bold text-gray-900">
                            Bs. {mes.ventas.toFixed(2)}
                            </div>

                            <div className="text-xs text-gray-400">
                            {mes.unidades}{" "}
                            {mes.unidades === 1 ? "unidad" : "unidades"}
                            </div>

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