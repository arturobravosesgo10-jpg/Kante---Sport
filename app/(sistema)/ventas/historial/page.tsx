"use client";

import { useEffect, useState } from "react";
import {
  IoEyeOutline,
  IoReceiptOutline,
  IoSearchOutline,
  IoCloseOutline,
} from "react-icons/io5";

export default function HistorialVentas() {
  const [ventas, setVentas] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [ventaSeleccionada, setVentaSeleccionada] = useState<any>(null);

  // ==============================
  // CARGAR VENTAS
  // ==============================
  useEffect(() => {
    cargarVentas();
  }, []);

  const cargarVentas = async () => {
    try {
      const respuesta = await fetch("/api/ventas/historial");
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        console.error(datos.error);
        return;
      }

      setVentas(datos);
    } catch (error) {
      console.error("Error al cargar historial:", error);
    }
  };

  // ==============================
  // FILTRAR VENTAS
  // ==============================
  const ventasFiltradas = ventas.filter((venta) => {
    const texto = `
      ${venta.id}
      ${venta.usuario?.nombre || ""}
      ${venta.usuario?.usuario || ""}
      ${venta.estado}
    `.toLowerCase();

    const coincideBusqueda = texto.includes(busqueda.toLowerCase());

    const fechaVenta = new Date(venta.fecha);

    const coincideDesde =
      !fechaDesde || fechaVenta >= new Date(`${fechaDesde}T00:00:00`);

    const coincideHasta =
      !fechaHasta || fechaVenta <= new Date(`${fechaHasta}T23:59:59`);

    return coincideBusqueda && coincideDesde && coincideHasta;
  });

  // ==============================
  // FORMATEAR FECHA
  // ==============================
  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString("es-BO", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  return (
    <main className="min-h-screen bg-gray-100">
      {/* ================================= */}
      {/* ENCABEZADO */}
      {/* ================================= */}
      <header className="bg-black text-white px-4 py-4 sm:px-6 sm:py-5 md:px-8">
        <div className="flex items-center gap-3">
          <IoReceiptOutline size={24} className="text-green-500 sm:w-7 sm:h-7" />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Historial de ventas</h1>
            <p className="text-gray-400 text-xs sm:text-sm">
              Consulta las ventas realizadas en Kante Sport
            </p>
          </div>
        </div>
      </header>

      {/* ================================= */}
      {/* CONTENIDO */}
      {/* ================================= */}
      <section className="p-4 sm:p-6 md:p-8">
        {/* BUSCADOR Y FILTROS */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4 sm:mb-6">
          {/* BUSCADOR */}
          <div className="flex items-center gap-3 border rounded-lg px-3 py-2.5 sm:px-4 sm:py-2">
            <IoSearchOutline size={20} className="text-gray-500 shrink-0" />
            <input
              type="text"
              placeholder="Buscar por venta, vendedor o estado..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full outline-none text-black placeholder:text-gray-500 text-sm sm:text-base"
            />
          </div>

          {/* FILTROS DE FECHA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Desde
              </label>
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-green-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hasta
              </label>
              <input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-green-500 text-sm"
              />
            </div>
          </div>

          {/* LIMPIAR FECHAS */}
          {(fechaDesde || fechaHasta) && (
            <button
              onClick={() => {
                setFechaDesde("");
                setFechaHasta("");
              }}
              className="mt-3 text-sm text-green-600 hover:text-green-700 font-medium"
            >
              Limpiar fechas
            </button>
          )}
        </div>

        {/* ================================= */}
        {/* LISTADO DE VENTAS */}
        {/* ================================= */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 sm:p-6 border-b">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-black">
                Ventas realizadas
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {ventasFiltradas.length} ventas encontradas
              </p>
            </div>
          </div>

          {ventasFiltradas.length === 0 ? (
            <div className="text-center py-12 sm:py-16 text-gray-500 px-4">
              <IoReceiptOutline
                size={48}
                className="mx-auto mb-4 text-gray-300"
              />
              <p className="font-semibold">No hay ventas encontradas</p>
              <p className="text-sm mt-1">
                Las ventas realizadas aparecerán aquí.
              </p>
            </div>
          ) : (
            <>
              {/* ========== VISTA MÓVIL (CARDS) ========== */}
              <div className="md:hidden divide-y">
                {ventasFiltradas.map((venta) => (
                  <div
                    key={venta.id}
                    className="p-4 hover:bg-gray-50 active:bg-gray-100"
                  >
                    {/* Cabecera de la card */}
                    <div className="flex justify-between items-start gap-3 mb-3">
                      <div>
                        <span className="font-bold text-black text-lg">
                          #{venta.id}
                        </span>
                        <p className="text-gray-500 text-sm mt-0.5">
                          {formatearFecha(venta.fecha)}
                        </p>
                      </div>

                      {venta.estado === "COMPLETADA" ? (
                        <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                          COMPLETADA
                        </span>
                      ) : (
                        <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                          ANULADA
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div className="space-y-1.5 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Vendedor</span>
                        <span className="font-medium text-black text-right">
                          {venta.usuario?.nombre || "Sin usuario"}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Productos</span>
                        <span className="font-medium text-black">
                          {venta.detalles?.reduce(
                            (total: number, detalle: any) =>
                              total + detalle.cantidad,
                            0
                          ) || 0}{" "}
                          unidades
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Total</span>
                        <span className="font-bold text-green-600">
                          Bs. {Number(venta.total).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Botón */}
                    <button
                      onClick={() => setVentaSeleccionada(venta)}
                      className="w-full flex items-center justify-center gap-2 bg-black hover:bg-gray-800 active:bg-gray-900 text-white px-4 py-2.5 rounded-lg text-sm font-semibold"
                    >
                      <IoEyeOutline size={18} />
                      Ver detalle
                    </button>
                  </div>
                ))}
              </div>

              {/* ========== VISTA DESKTOP (TABLA) ========== */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                        Venta
                      </th>
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                        Fecha
                      </th>
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                        Vendedor
                      </th>
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">
                        Productos
                      </th>
                      <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">
                        Total
                      </th>
                      <th className="text-center px-6 py-4 text-sm font-semibold text-gray-600">
                        Estado
                      </th>
                      <th className="text-center px-6 py-4 text-sm font-semibold text-gray-600">
                        Acción
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {ventasFiltradas.map((venta) => (
                      <tr key={venta.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <span className="font-bold text-black">
                            #{venta.id}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-gray-600">
                          {formatearFecha(venta.fecha)}
                        </td>

                        <td className="px-6 py-4">
                          <p className="font-semibold text-black">
                            {venta.usuario?.nombre || "Sin usuario"}
                          </p>
                          <p className="text-gray-500 text-sm">
                            {venta.usuario?.usuario || ""}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-semibold">
                            {venta.detalles?.reduce(
                              (total: number, detalle: any) =>
                                total + detalle.cantidad,
                              0
                            ) || 0}{" "}
                            unidades
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <span className="font-bold text-green-600">
                            Bs. {Number(venta.total).toFixed(2)}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-center">
                          {venta.estado === "COMPLETADA" ? (
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                              COMPLETADA
                            </span>
                          ) : (
                            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">
                              ANULADA
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => setVentaSeleccionada(venta)}
                            className="inline-flex items-center gap-2 bg-black hover:bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                          >
                            <IoEyeOutline size={18} />
                            Ver
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ================================= */}
      {/* MODAL DETALLE */}
      {/* ================================= */}
      {ventaSeleccionada && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-xl shadow-xl w-full max-w-2xl max-h-[92vh] sm:max-h-[90vh] overflow-y-auto">
            {/* CABECERA */}
            <div className="bg-black text-white px-4 py-4 sm:px-6 sm:py-4 rounded-t-2xl sm:rounded-t-xl flex justify-between items-center sticky top-0 z-10">
              <div>
                <h2 className="text-lg sm:text-xl font-bold">
                  Venta #{ventaSeleccionada.id}
                </h2>
                <p className="text-gray-400 text-xs sm:text-sm">
                  {formatearFecha(ventaSeleccionada.fecha)}
                </p>
              </div>

              <button
                onClick={() => setVentaSeleccionada(null)}
                className="text-gray-300 hover:text-white p-1"
              >
                <IoCloseOutline size={28} />
              </button>
            </div>

            {/* INFORMACIÓN */}
            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-5 sm:mb-6">
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                  <p className="text-gray-500 text-sm">Vendedor</p>
                  <p className="font-bold text-black mt-1">
                    {ventaSeleccionada.usuario?.nombre}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                  <p className="text-gray-500 text-sm">Estado</p>
                  <p
                    className={`font-bold mt-1 ${
                      ventaSeleccionada.estado === "COMPLETADA"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {ventaSeleccionada.estado}
                  </p>
                </div>
              </div>

              {/* DETALLES */}
              <h3 className="font-bold text-base sm:text-lg text-black mb-3">
                Productos vendidos
              </h3>

              <div className="space-y-3">
                {ventaSeleccionada.detalles?.map((detalle: any) => (
                  <div
                    key={detalle.id}
                    className="border rounded-lg p-3 sm:p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2"
                  >
                    <div>
                      <p className="font-bold text-black">
                        {detalle.producto?.nombre}
                      </p>
                      <p className="text-gray-500 text-sm">
                        Código: {detalle.producto?.codigo}
                      </p>
                      <p className="text-gray-500 text-sm">
                        Talla: {detalle.talla}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-gray-500 text-sm">
                        {detalle.cantidad} × Bs.{" "}
                        {Number(detalle.precio).toFixed(2)}
                      </p>
                      <p className="font-bold text-green-600">
                        Bs. {Number(detalle.subtotal).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* TOTAL */}
              <div className="border-t mt-5 sm:mt-6 pt-4 sm:pt-5 flex justify-between items-center">
                <span className="font-semibold text-gray-600">
                  Total de venta
                </span>
                <span className="text-xl sm:text-2xl font-bold text-green-600">
                  Bs. {Number(ventaSeleccionada.total).toFixed(2)}
                </span>
              </div>

              {/* BOTONES */}
              <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-3 mt-5 sm:mt-6">
                <div>
                  {ventaSeleccionada.estado === "COMPLETADA" && (
                    <button
                      onClick={async () => {
                        const confirmar = window.confirm(
                          `¿Estás seguro de anular la venta #${ventaSeleccionada.id}?\n\nLos productos serán devueltos al inventario.`
                        );

                        if (!confirmar) return;

                        try {
                          const respuesta = await fetch(
                            `/api/ventas/${ventaSeleccionada.id}`,
                            { method: "PUT" }
                          );

                          const datos = await respuesta.json();

                          if (!respuesta.ok) {
                            alert(
                              datos.error || "No se pudo anular la venta"
                            );
                            return;
                          }

                          alert(
                            `Venta #${datos.ventaId} anulada correctamente.\n\nEl stock fue devuelto al inventario.`
                          );

                          setVentaSeleccionada(null);
                          await cargarVentas();
                        } catch (error) {
                          console.error("Error al anular venta:", error);
                          alert("Ocurrió un error al anular la venta");
                        }
                      }}
                      className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm"
                    >
                      Anular venta
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setVentaSeleccionada(null)}
                  className="w-full sm:w-auto px-5 py-2.5 border rounded-lg hover:bg-gray-100 text-black font-medium text-sm"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}