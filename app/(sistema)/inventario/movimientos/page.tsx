"use client";

import { useEffect, useState } from "react";
import {
  IoSearchOutline,
  IoArrowDownOutline,
  IoArrowUpOutline,
  IoSwapVerticalOutline,
} from "react-icons/io5";

export default function Movimientos() {
  const [movimientos, setMovimientos] = useState<any[]>([]);
  const [filtro, setFiltro] = useState("TODOS");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    cargarMovimientos();
  }, []);

  const cargarMovimientos = async () => {
    try {
      const respuesta = await fetch("/api/movimientos");
      const datos = await respuesta.json();

      setMovimientos(datos);
    } catch (error) {
      console.error("Error al cargar movimientos:", error);
    }
  };

  const movimientosFiltrados = movimientos.filter((movimiento) => {
    const coincideTipo =
      filtro === "TODOS" || movimiento.tipo === filtro;

    const textoBusqueda = busqueda.toLowerCase();

    const coincideBusqueda =
      movimiento.producto?.nombre
        ?.toLowerCase()
        .includes(textoBusqueda) ||
      movimiento.producto?.codigo
        ?.toLowerCase()
        .includes(textoBusqueda) ||
      movimiento.talla
        ?.toLowerCase()
        .includes(textoBusqueda) ||
      movimiento.motivo
        ?.toLowerCase()
        .includes(textoBusqueda);

    return coincideTipo && coincideBusqueda;
  });

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString("es-BO", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  const totalEntradas = movimientos.filter(
    (movimiento) => movimiento.tipo === "ENTRADA"
  ).length;

  const totalSalidas = movimientos.filter(
    (movimiento) => movimiento.tipo === "SALIDA"
  ).length;

  return (
    <main className="min-h-screen bg-gray-100">
      {/* ENCABEZADO */}
      <header className="bg-black text-white px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
        <h1 className="text-2xl font-bold">Movimientos</h1>
        <p className="text-gray-400 text-sm mt-1">
          Historial de entradas y salidas del inventario
        </p>
      </header>

      {/* CONTENIDO */}
      <section className="p-4 sm:p-6 lg:p-8">
        {/* TARJETAS RESUMEN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 mb-6">
          {/* TODOS */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500">
                  Todos los movimientos
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {movimientos.length}
                </p>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg shrink-0">
                <IoSwapVerticalOutline
                  size={26}
                  className="text-gray-700"
                />
              </div>
            </div>
          </div>

          {/* ENTRADAS */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500">Entradas</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {totalEntradas}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg shrink-0">
                <IoArrowDownOutline
                  size={26}
                  className="text-green-600"
                />
              </div>
            </div>
          </div>

          {/* SALIDAS */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 sm:p-6 sm:col-span-2 xl:col-span-1">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500">Salidas</p>
                <p className="text-3xl font-bold text-red-600 mt-2">
                  {totalSalidas}
                </p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg shrink-0">
                <IoArrowUpOutline
                  size={26}
                  className="text-red-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* FILTROS */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 sm:p-5 mb-6">
          <div className="flex flex-col xl:flex-row gap-4">
            {/* BUSCADOR */}
            <div className="relative flex-1 min-w-0">
              <IoSearchOutline
                size={20}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Buscar producto, código, talla o motivo..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 text-black outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* BOTONES */}
            <div className="grid grid-cols-3 sm:flex gap-2">
              <button
                onClick={() => setFiltro("TODOS")}
                className={`px-3 sm:px-5 py-2.5 rounded-lg font-semibold text-sm sm:text-base transition ${
                  filtro === "TODOS"
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Todos
              </button>

              <button
                onClick={() => setFiltro("ENTRADA")}
                className={`px-3 sm:px-5 py-2.5 rounded-lg font-semibold text-sm sm:text-base transition ${
                  filtro === "ENTRADA"
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Entradas
              </button>

              <button
                onClick={() => setFiltro("SALIDA")}
                className={`px-3 sm:px-5 py-2.5 rounded-lg font-semibold text-sm sm:text-base transition ${
                  filtro === "SALIDA"
                    ? "bg-red-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Salidas
              </button>
            </div>
          </div>
        </div>

        {/* TABLA */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div
            className="px-4 sm:px-6 py-4 text-white flex items-center justify-between"
            style={{ backgroundColor: "#000000" }}
          >
            <div>
              <h2 className="text-lg font-bold">
                Historial de movimientos
              </h2>
              <p className="text-sm text-green-100 mt-1">
                {movimientosFiltrados.length} movimiento
                {movimientosFiltrados.length !== 1 ? "s" : ""} encontrado
                {movimientosFiltrados.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead
                className="border-b text-white"
                style={{ backgroundColor: "#0c0d0d" }}
              >
                <tr>
                  <th className="text-left px-5 py-4 text-xs font-bold uppercase tracking-wide text-white">
                    Fecha
                  </th>
                  <th className="text-left px-5 py-4 text-xs font-bold uppercase tracking-wide text-white">
                    Producto
                  </th>
                  <th className="text-left px-5 py-4 text-xs font-bold uppercase tracking-wide text-white">
                    Talla
                  </th>
                  <th className="text-left px-5 py-4 text-xs font-bold uppercase tracking-wide text-white">
                    Tipo
                  </th>
                  <th className="text-left px-5 py-4 text-xs font-bold uppercase tracking-wide text-white">
                    Cantidad
                  </th>
                  <th className="text-left px-5 py-4 text-xs font-bold uppercase tracking-wide text-white">
                    Stock
                  </th>
                  <th className="text-left px-5 py-4 text-xs font-bold uppercase tracking-wide text-white">
                    Motivo
                  </th>
                  <th className="text-left px-5 py-4 text-xs font-bold uppercase tracking-wide text-white">
                    Usuario
                  </th>
                </tr>
              </thead>

              <tbody>
                {movimientosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-14">
                      <IoSwapVerticalOutline
                        size={42}
                        className="mx-auto text-gray-300 mb-3"
                      />
                      <p className="text-gray-500 font-semibold">
                        No hay movimientos registrados
                      </p>
                      <p className="text-gray-400 text-sm mt-1">
                        Los movimientos aparecerán aquí.
                      </p>
                    </td>
                  </tr>
                ) : (
                  movimientosFiltrados.map((movimiento) => (
                    <tr
                      key={movimiento.id}
                      className="border-b last:border-b-0 hover:bg-gray-50 transition"
                    >
                      {/* FECHA */}
                      <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                        {formatearFecha(movimiento.fecha)}
                      </td>

                      {/* PRODUCTO */}
                      <td className="px-5 py-4">
                        <div className="font-semibold text-gray-800">
                          {movimiento.producto?.nombre}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {movimiento.producto?.codigo}
                        </div>
                      </td>

                      {/* TALLA */}
                      <td className="px-5 py-4">
                        <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-md text-sm font-semibold">
                          {movimiento.talla || "GENERAL"}
                        </span>
                      </td>

                      {/* TIPO */}
                      <td className="px-5 py-4">
                        {movimiento.tipo === "ENTRADA" ? (
                          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-100 text-green-700 text-sm font-bold whitespace-nowrap">
                            <IoArrowDownOutline size={16} />
                            Entrada
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-100 text-red-700 text-sm font-bold whitespace-nowrap">
                            <IoArrowUpOutline size={16} />
                            Salida
                          </span>
                        )}
                      </td>

                      {/* CANTIDAD */}
                      <td className="px-5 py-4">
                        <span
                          className={`text-lg font-bold ${
                            movimiento.tipo === "ENTRADA"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {movimiento.tipo === "ENTRADA"
                            ? `+${movimiento.cantidad}`
                            : `-${movimiento.cantidad}`}
                        </span>
                      </td>

                      {/* STOCK */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
                          <span className="text-gray-500">
                            {movimiento.stockAnterior}
                          </span>
                          <span className="text-gray-400">→</span>
                          <span
                            className={
                              movimiento.tipo === "ENTRADA"
                                ? "text-green-600"
                                : "text-red-600"
                            }
                          >
                            {movimiento.stockActual}
                          </span>
                        </div>
                      </td>

                      {/* MOTIVO */}
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {movimiento.motivo || "—"}
                      </td>

                      {/* USUARIO */}
                      <td className="px-5 py-4">
                        <span className="text-sm font-medium text-gray-700">
                          {movimiento.usuario?.nombre || "—"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
