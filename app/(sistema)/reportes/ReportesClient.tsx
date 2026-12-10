"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  IoPrintOutline,
  IoCalendarOutline,
} from "react-icons/io5";

interface Reporte {
  periodo: {
    mes: string;
    anio: number;
    numeroMes: number;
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

  ventasPorSemana: {
    semana: number;
    ventas: number;
    unidades: number;
  }[];
}

const meses = [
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

export default function Reportes() {
  const fechaActual = new Date();

  const [mesSeleccionado, setMesSeleccionado] = useState(
    `${fechaActual.getFullYear()}-${String(
      fechaActual.getMonth() + 1
    ).padStart(2, "0")}`
  );

  const [reporte, setReporte] = useState<Reporte | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarReporte = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await fetch(
        `/api/reportes?mes=${mesSeleccionado}`
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.error || "No se pudo cargar el reporte");
      }

      setReporte(datos);
    } catch (error) {
      console.error(error);
      setError("No se pudo cargar el reporte");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarReporte();
  }, [mesSeleccionado]);

  const formatearBs = (valor: number) => {
    return `Bs ${valor.toLocaleString("es-BO", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const nombreMes = reporte
    ? meses[reporte.periodo.numeroMes - 1]
    : "";

  const maxVentas =
    reporte?.ventasPorSemana.length
      ? Math.max(
          ...reporte.ventasPorSemana.map((semana) => semana.ventas),
          1
        )
      : 1;

  return (
    <div className="min-h-screen bg-gray-100 print:bg-white print:p-0">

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
              href="/reportes/anual"
              className="flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-300 px-4 py-2.5 sm:px-5 sm:py-3 rounded-lg hover:bg-gray-50 hover:border-green-500 hover:text-green-700 transition font-medium text-sm"
            >
              <IoCalendarOutline size={18} className="sm:w-5 sm:h-5" />
              Reporte anual
            </Link>

            <button
              onClick={() => window.print()}
              className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-lg hover:bg-green-700 transition text-sm font-medium"
            >
              <IoPrintOutline size={18} className="sm:w-5 sm:h-5" />
              Imprimir reporte
            </button>
          </div>
        </div>
      </header>

      {/* ================================= */}
      {/* CONTENIDO */}
      {/* ================================= */}
      <div className="p-4 sm:p-6 md:p-8">

        {/* SELECTOR DE MES */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-5 mb-4 sm:mb-6 print:hidden">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            {/* INFORMACIÓN */}
            <div className="flex items-center gap-3">
              <div className="bg-green-100 text-green-700 p-2.5 sm:p-3 rounded-lg shrink-0">
                <IoCalendarOutline size={20} className="sm:w-[22px] sm:h-[22px]" />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">
                  Periodo
                </p>
                <p className="text-xs sm:text-sm text-gray-400">
                  Selecciona el mes
                </p>
              </div>
            </div>

            {/* CONTROL DEL MES */}
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              {/* ANTERIOR */}
              <button
                onClick={() => {
                  const [anio, mes] = mesSeleccionado
                    .split("-")
                    .map(Number);

                  const fecha = new Date(anio, mes - 2, 1);

                  const nuevoMes = `${fecha.getFullYear()}-${String(
                    fecha.getMonth() + 1
                  ).padStart(2, "0")}`;

                  setMesSeleccionado(nuevoMes);
                }}
                className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition shrink-0"
                title="Mes anterior"
              >
                ←
              </button>

              {/* MES ACTUAL */}
              <div className="min-w-[140px] sm:min-w-[190px] text-center px-2">
                <p className="text-base sm:text-lg font-bold text-gray-900 uppercase leading-tight">
                  {(() => {
                    const [anio, mes] = mesSeleccionado
                      .split("-")
                      .map(Number);
                    return `${meses[mes - 1]} ${anio}`;
                  })()}
                </p>
              </div>

              {/* SIGUIENTE */}
              <button
                onClick={() => {
                  const [anio, mes] = mesSeleccionado
                    .split("-")
                    .map(Number);

                  const fecha = new Date(anio, mes, 1);

                  const nuevoMes = `${fecha.getFullYear()}-${String(
                    fecha.getMonth() + 1
                  ).padStart(2, "0")}`;

                  setMesSeleccionado(nuevoMes);
                }}
                className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition shrink-0"
                title="Mes siguiente"
              >
                →
              </button>
            </div>
          </div>
        </div>

        {/* ESTADOS */}
        {cargando && (
          <div className="bg-white rounded-xl p-8 sm:p-10 text-center text-gray-500">
            Cargando reporte...
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 sm:p-5 text-sm">
            {error}
          </div>
        )}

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
                    REPORTE MENSUAL
                  </p>
                  <p className="text-xl font-bold text-gray-900 mt-1">
                    {nombreMes} {reporte.periodo.anio}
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

                {/* Cards en móvil / Tabla en desktop */}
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
                      <span className={`text-sm ${item.highlight ? "font-semibold text-gray-900" : "text-gray-600"}`}>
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
              {/* PRODUCTOS MÁS VENDIDOS */}
              {/* ================================= */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-gray-200">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 border-l-4 border-green-600 pl-3">
                    Productos vendidos del mes
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Detalle de productos vendidos, ordenado por unidades.
                  </p>
                </div>

                {reporte.productosMasVendidos.length === 0 ? (
                  <div className="p-8 sm:p-10 text-center text-gray-500 text-sm">
                    No hay ventas en este mes.
                  </div>
                ) : (
                  <>
                    {/* Cards móvil */}
                    <div className="md:hidden divide-y">
                      {reporte.productosMasVendidos.map((producto, index) => (
                        <div key={producto.productoId} className="p-4">
                          <div className="flex justify-between items-start gap-3 mb-2">
                            <div className="flex items-start gap-2 min-w-0">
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
              {/* VENTAS POR SEMANA */}
              {/* ================================= */}
              <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-gray-200">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 border-l-4 border-green-600 pl-3">
                    Ventas por semana
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Ventas registradas por semana.
                  </p>
                </div>

                <div className="p-4 sm:p-6">
                  {/* GRÁFICA */}
                  <div className="relative h-64 sm:h-72 md:h-80 overflow-hidden">
                    {/* LÍNEAS DE REFERENCIA */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                      <div className="border-t border-gray-100 w-full" />
                      <div className="border-t border-gray-100 w-full" />
                      <div className="border-t border-gray-100 w-full" />
                      <div className="border-t border-gray-100 w-full" />
                      <div className="border-t border-gray-100 w-full" />
                    </div>

                    {/* COLUMNAS */}
                    <div className="absolute inset-0 flex items-end justify-around px-2 sm:px-4 md:px-8 gap-1">
                      {reporte.ventasPorSemana.map((semana) => {
                        const porcentaje =
                          maxVentas > 0
                            ? (semana.ventas / maxVentas) * 100
                            : 0;

                        return (
                          <div
                            key={semana.semana}
                            className="h-[85%] flex flex-col justify-end items-center flex-1 max-w-[70px] sm:max-w-[90px] md:w-24"
                          >
                            {/* VALOR */}
                            <div className="mb-1.5 sm:mb-2 text-[10px] sm:text-xs md:text-sm font-bold text-gray-700 text-center leading-tight px-0.5">
                              {semana.ventas > 0
                                ? formatearBs(semana.ventas)
                                : "Bs 0"}
                            </div>

                            {/* COLUMNA */}
                            <div
                              className="w-8 sm:w-10 md:w-14 bg-green-600 rounded-t-lg transition-all duration-500 hover:bg-green-700"
                              style={{
                                height:
                                  semana.ventas > 0
                                    ? `${Math.max(porcentaje, 4)}%`
                                    : "4px",
                              }}
                              title={`${formatearBs(
                                semana.ventas
                              )} - ${semana.unidades} unidades`}
                            />

                            {/* SEMANA */}
                            <div className="mt-2 sm:mt-3 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-600 text-center">
                              Sem {semana.semana}
                            </div>

                            {/* UNIDADES */}
                            <div className="text-[9px] sm:text-[10px] md:text-xs text-gray-400 mt-0.5 text-center leading-tight">
                              {semana.unidades}{" "}
                              {semana.unidades === 1 ? "u" : "u"}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

            </div>

            {/* PIE DE PÁGINA PARA IMPRESIÓN */}
            <div className="hidden print:block print-footer">
              KANTE SPORT · Tienda física · Yapacaní, Santa Cruz, Bolivia
            </div>
          </div>
        )}
      </div>
    </div>
  );
}