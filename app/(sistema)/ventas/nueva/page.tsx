"use client";

import { useEffect, useState } from "react";
import {
  IoSearchOutline,
  IoAddOutline,
  IoCloseOutline,
  IoRemoveOutline,
  IoCartOutline,
  IoTrashOutline,
  IoCheckmarkCircleOutline,
} from "react-icons/io5";

export default function Ventas() {
  const [productos, setProductos] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState("");

  const [productoSeleccionado, setProductoSeleccionado] =
    useState<any>(null);

  const [tallaSeleccionada, setTallaSeleccionada] = useState("");
  const [cantidad, setCantidad] = useState(1);

  const [carrito, setCarrito] = useState<any[]>([]);

  useEffect(() => {
    cargarProductos();
  }, []);

  // ==============================
  // CARGAR PRODUCTOS
  // ==============================

  const cargarProductos = async () => {
    try {
      const respuesta = await fetch("/api/productos");
      const datos = await respuesta.json();

      setProductos(datos);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  // ==============================
  // BUSCAR PRODUCTOS
  // ==============================

  const productosFiltrados = productos.filter((producto) =>
    `${producto.nombre} ${producto.codigo} ${producto.marca || ""}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  // ==============================
  // PRODUCTO CON TALLA
  // ==============================

  const esProductoConTalla =
    productoSeleccionado &&
    productoSeleccionado.categoria !== "Pelotas";

  // ==============================
  // STOCK SELECCIONADO
  // ==============================

  const stockSeleccionado =
    productoSeleccionado?.stocks?.find(
      (stock: any) =>
        stock.talla === tallaSeleccionada
    );

  // ==============================
  // STOCK DISPONIBLE
  // ==============================

  const stockDisponible = esProductoConTalla
    ? Number(stockSeleccionado?.cantidad || 0)
    : Number(
        productoSeleccionado?.stocks?.find(
          (stock: any) =>
            stock.talla === "GENERAL"
        )?.cantidad || 0
      );

  // ==============================
  // AGREGAR AL CARRITO
  // ==============================

  const agregarAlCarrito = () => {
    if (!productoSeleccionado) return;

    // Verificar talla
    if (esProductoConTalla && !tallaSeleccionada) {
      alert("Selecciona una talla");
      return;
    }

    // Verificar stock
    if (stockDisponible <= 0) {
      alert("No hay stock disponible");
      return;
    }

    // Verificar cantidad
    if (cantidad > stockDisponible) {
      alert("La cantidad supera el stock disponible");
      return;
    }

    const talla = esProductoConTalla
      ? tallaSeleccionada
      : "GENERAL";

    setCarrito((carritoActual) => {
      const productoExistente =
        carritoActual.find(
          (item) =>
            item.productoId ===
              productoSeleccionado.id &&
            item.talla === talla
        );

      // SI YA EXISTE
      if (productoExistente) {
        const nuevaCantidad =
          productoExistente.cantidad + cantidad;

        if (nuevaCantidad > stockDisponible) {
          alert(
            "No puedes agregar más productos que el stock disponible"
          );

          return carritoActual;
        }

        return carritoActual.map((item) =>
          item.productoId ===
            productoSeleccionado.id &&
          item.talla === talla
            ? {
                ...item,
                cantidad: nuevaCantidad,
              }
            : item
        );
      }

      // PRODUCTO NUEVO
      return [
        ...carritoActual,
        {
          productoId: productoSeleccionado.id,
          nombre: productoSeleccionado.nombre,
          codigo: productoSeleccionado.codigo,
          talla,
          precio: Number(
            productoSeleccionado.precioVenta
          ),
          cantidad,
          stockDisponible,
        },
      ];
    });

    // Limpiar modal
    setProductoSeleccionado(null);
    setTallaSeleccionada("");
    setCantidad(1);
  };

  // ==============================
  // AUMENTAR CANTIDAD
  // ==============================

  const aumentarCantidad = (index: number) => {
    setCarrito((carritoActual) =>
      carritoActual.map((item, i) => {
        if (i !== index) return item;

        if (
          item.cantidad >=
          item.stockDisponible
        ) {
          return item;
        }

        return {
          ...item,
          cantidad: item.cantidad + 1,
        };
      })
    );
  };

  // ==============================
  // DISMINUIR CANTIDAD
  // ==============================

  const disminuirCantidad = (index: number) => {
    setCarrito((carritoActual) =>
      carritoActual
        .map((item, i) => {
          if (i !== index) return item;

          return {
            ...item,
            cantidad: item.cantidad - 1,
          };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  // ==============================
  // ELIMINAR PRODUCTO
  // ==============================

  const eliminarDelCarrito = (index: number) => {
    setCarrito((carritoActual) =>
      carritoActual.filter(
        (_, i) => i !== index
      )
    );
  };

  // ==============================
  // TOTAL DE PRODUCTOS
  // ==============================

  const totalProductos = carrito.reduce(
    (total, item) =>
      total + item.cantidad,
    0
  );

  // ==============================
  // TOTAL DE VENTA
  // ==============================

  const totalVenta = carrito.reduce(
    (total, item) =>
      total +
      item.precio * item.cantidad,
    0
  );

  // ==============================
  // CONFIRMAR VENTA
  // ==============================

  const confirmarVenta = async () => {
    if (carrito.length === 0) {
      alert("El carrito está vacío");
      return;
    }

    try {
      const respuesta = await fetch("/api/ventas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          usuarioId: 1,
          productos: carrito,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert(
          datos.error ||
            "No se pudo registrar la venta"
        );
        return;
      }

      alert(
        `Venta #${datos.ventaId} registrada correctamente.\n\nTotal: Bs. ${Number(
          datos.total
        ).toFixed(2)}`
      );

      // Vaciar carrito
      setCarrito([]);

      // Limpiar selección
      setProductoSeleccionado(null);
      setTallaSeleccionada("");
      setCantidad(1);

      // Actualizar productos y stock
      await cargarProductos();

    } catch (error) {
      console.error(
        "Error al confirmar venta:",
        error
      );

      alert(
        "Ocurrió un error al registrar la venta"
      );
    }
  };

  return (
    <main className="min-h-screen bg-gray-100">

      {/* ================================= */}
      {/* ENCABEZADO */}
      {/* ================================= */}

      <header className="bg-black text-white px-8 py-5 flex justify-between items-center">

        <div>
          <h1 className="text-2xl font-bold">
            Ventas
          </h1>

          <p className="text-gray-400 text-sm">
            Registro de ventas de Kante Sport
          </p>
        </div>

        <div className="bg-green-600 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold">

          <IoCartOutline size={22} />

          Nueva venta

          {carrito.length > 0 && (
            <span className="bg-white text-green-700 w-6 h-6 rounded-full flex items-center justify-center text-sm">
              {carrito.length}
            </span>
          )}

        </div>

      </header>

      {/* ================================= */}
      {/* CONTENIDO */}
      {/* ================================= */}

      <section className="p-8">

        {/* BUSCADOR */}

        <div className="bg-white rounded-xl p-4 shadow-sm mb-6">

          <div className="flex items-center gap-3 border rounded-lg px-4 py-2">

            <IoSearchOutline
              size={22}
              className="text-gray-500"
            />

            <input
              type="text"
              placeholder="Buscar por nombre, código o marca..."
              value={busqueda}
              onChange={(e) =>
                setBusqueda(e.target.value)
              }
              className="w-full outline-none text-black placeholder:text-gray-500"
            />

          </div>

        </div>

        {/* ================================= */}
        {/* PRODUCTOS */}
        {/* ================================= */}

        <div className="bg-white rounded-xl shadow-sm p-6">

          <div className="flex justify-between items-center mb-5">

            <div>
              <h2 className="text-xl font-bold text-black">
                Productos
              </h2>

              <p className="text-gray-500 text-sm">
                Selecciona un producto para agregarlo a la venta
              </p>
            </div>

            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
              {productosFiltrados.length} productos
            </span>

          </div>

          {productosFiltrados.length === 0 ? (

            <div className="text-center py-12 text-gray-500">
              No hay productos encontrados
            </div>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

              {productosFiltrados.map(
                (producto) => {

                  const stockTotal =
                    producto.stocks?.reduce(
                      (
                        total: number,
                        stock: any
                      ) =>
                        total +
                        Number(
                          stock.cantidad
                        ),
                      0
                    ) || 0;

                  return (

                    <div
                      key={producto.id}
                      className="border rounded-xl p-5 hover:shadow-md transition"
                    >

                      <div className="flex justify-between items-start">

                        <div>

                          <h3 className="font-bold text-lg text-black">
                            {producto.nombre}
                          </h3>

                          <p className="text-gray-500 text-sm">
                            Código: {producto.codigo}
                          </p>

                          <p className="text-gray-500 text-sm">
                            {producto.marca ||
                              "Sin marca"}
                          </p>

                        </div>

                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                          {producto.categoria}
                        </span>

                      </div>

                      <div className="mt-5 flex justify-between items-center">

                        <div>

                          <p className="text-green-600 text-xl font-bold">
                            Bs.{" "}
                            {Number(
                              producto.precioVenta
                            ).toFixed(2)}
                          </p>

                          <p className="text-gray-500 text-sm mt-1">
                            Stock:{" "}
                            <span className="font-semibold text-black">
                              {stockTotal}
                            </span>
                          </p>

                        </div>

                        <button
                          onClick={() => {
                            setProductoSeleccionado(
                              producto
                            );

                            setTallaSeleccionada(
                              ""
                            );

                            setCantidad(1);
                          }}
                          disabled={stockTotal <= 0}
                          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2"
                        >

                          <IoAddOutline
                            size={20}
                          />

                          Agregar

                        </button>

                      </div>

                    </div>

                  );
                }
              )}

            </div>

          )}

        </div>

        {/* ================================= */}
        {/* CARRITO */}
        {/* ================================= */}

        <div className="mt-6 bg-white rounded-xl shadow-sm p-6">

          <div className="flex justify-between items-center mb-5">

            <div>

              <h2 className="text-xl font-bold text-black">
                Carrito de venta
              </h2>

              <p className="text-gray-500 text-sm">
                Productos seleccionados para la venta
              </p>

            </div>

            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
              {totalProductos} unidades
            </span>

          </div>

          {carrito.length === 0 ? (

            <div className="text-center py-10 text-gray-500">

              <IoCartOutline
                size={45}
                className="mx-auto mb-3 text-gray-300"
              />

              El carrito está vacío

            </div>

          ) : (

            <div className="space-y-3">

              {carrito.map(
                (item, index) => (

                  <div
                    key={`${item.productoId}-${item.talla}`}
                    className="border rounded-lg p-4 flex justify-between items-center"
                  >

                    {/* INFORMACIÓN */}

                    <div>

                      <h3 className="font-bold text-black">
                        {item.nombre}
                      </h3>

                      <p className="text-gray-500 text-sm">
                        Código: {item.codigo}
                      </p>

                      <p className="text-gray-500 text-sm">
                        Talla:{" "}
                        <span className="font-semibold">
                          {item.talla}
                        </span>
                      </p>

                      <p className="text-green-600 font-semibold mt-1">
                        Bs.{" "}
                        {item.precio.toFixed(2)}
                        {" "}
                      </p>

                    </div>

                    {/* CONTROLES */}

                    <div className="flex items-center gap-4">

                      <button
                        onClick={() =>
                          disminuirCantidad(
                            index
                          )
                        }
                        className="w-9 h-9 rounded-lg bg-gray-200 hover:bg-gray-300 text-black flex items-center justify-center"
                      >
                        <IoRemoveOutline
                          size={18}
                        />
                      </button>

                      <span className="font-bold text-black w-6 text-center">
                        {item.cantidad}
                      </span>

                      <button
                        onClick={() =>
                          aumentarCantidad(
                            index
                          )
                        }
                        disabled={
                          item.cantidad >=
                          item.stockDisponible
                        }
                        className="w-9 h-9 rounded-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white flex items-center justify-center"
                      >
                        <IoAddOutline
                          size={18}
                        />
                      </button>

                      <div className="text-right min-w-[100px]">

                        <p className="font-bold text-green-600">
                          Bs.{" "}
                          {(
                            item.precio *
                            item.cantidad
                          ).toFixed(2)}
                        </p>

                      </div>

                      <button
                        onClick={() =>
                          eliminarDelCarrito(
                            index
                          )
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        <IoTrashOutline
                          size={22}
                        />
                      </button>

                    </div>

                  </div>

                )
              )}

              {/* ================================= */}
              {/* TOTAL */}
              {/* ================================= */}

              <div className="border-t pt-5 mt-5 flex justify-between items-center">

                <div>

                  <p className="text-gray-500 text-sm">
                    Total de productos
                  </p>

                  <p className="font-semibold text-black">
                    {totalProductos} unidades
                  </p>

                </div>

                <div className="text-right">

                  <p className="text-gray-500 text-sm">
                    Total de venta
                  </p>

                  <p className="text-3xl font-bold text-green-600">
                    Bs. {totalVenta.toFixed(2)}
                  </p>

                </div>

              </div>

              {/* CONFIRMAR */}

              <div className="flex justify-end pt-3">

                <button
                  onClick={confirmarVenta}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2"
                >

                  <IoCheckmarkCircleOutline
                    size={22}
                  />

                  Confirmar venta

                </button>

              </div>

            </div>

          )}

        </div>

      </section>

      {/* ================================= */}
      {/* MODAL */}
      {/* ================================= */}

      {productoSeleccionado && (

        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">

            {/* TÍTULO */}

            <div className="bg-black text-white px-6 py-4 rounded-t-xl flex justify-between items-center">

              <div>

                <h2 className="text-xl font-bold">
                  Agregar a la venta
                </h2>

                <p className="text-gray-400 text-sm">
                  Selecciona talla y cantidad
                </p>

              </div>

              <button
                onClick={() => {
                  setProductoSeleccionado(
                    null
                  );

                  setTallaSeleccionada(
                    ""
                  );

                  setCantidad(1);
                }}
                className="text-gray-300 hover:text-white"
              >
                <IoCloseOutline
                  size={28}
                />
              </button>

            </div>

            {/* INFORMACIÓN */}

            <div className="p-6">

              <div className="bg-gray-50 rounded-lg p-4 mb-5">

                <h3 className="font-bold text-lg text-black">
                  {productoSeleccionado.nombre}
                </h3>

                <p className="text-gray-500 text-sm">
                  {productoSeleccionado.codigo}
                </p>

                <p className="text-green-600 font-bold text-xl mt-2">
                  Bs.{" "}
                  {Number(
                    productoSeleccionado.precioVenta
                  ).toFixed(2)}
                </p>

              </div>

              {/* TALLA */}

              {esProductoConTalla && (

                <div className="mb-5">

                  <label className="block text-sm font-semibold mb-2 text-black">
                    Talla
                  </label>

                  <select
                    value={tallaSeleccionada}
                    onChange={(e) => {
                      setTallaSeleccionada(
                        e.target.value
                      );

                      setCantidad(1);
                    }}
                    className="w-full border rounded-lg px-3 py-2 text-black outline-none focus:ring-2 focus:ring-green-500"
                  >

                    <option value="">
                      Seleccionar talla
                    </option>

                    {productoSeleccionado.stocks?.map(
                      (stock: any) => (

                        <option
                          key={stock.id}
                          value={stock.talla}
                          disabled={
                            Number(
                              stock.cantidad
                            ) <= 0
                          }
                        >
                          Talla{" "}
                          {stock.talla} —{" "}
                          {stock.cantidad}{" "}
                          disponibles
                        </option>

                      )
                    )}

                  </select>

                </div>

              )}

              {/* PELOTAS */}

              {productoSeleccionado.categoria ===
                "Pelotas" && (

                <div className="mb-5">

                  <p className="text-sm font-semibold mb-2 text-black">
                    Stock disponible
                  </p>

                  <div className="bg-green-100 text-green-700 rounded-lg px-4 py-3 font-semibold">
                    {stockDisponible}{" "}
                    unidades disponibles
                  </div>

                </div>

              )}

              {/* CANTIDAD */}

              <div>

                <label className="block text-sm font-semibold mb-2 text-black">
                  Cantidad
                </label>

                <div className="flex items-center gap-3">

                  <button
                    type="button"
                    onClick={() =>
                      setCantidad(
                        Math.max(
                          1,
                          cantidad - 1
                        )
                      )
                    }
                    className="w-10 h-10 rounded-lg bg-gray-200 hover:bg-gray-300 text-black font-bold flex items-center justify-center"
                  >
                    <IoRemoveOutline
                      size={20}
                    />
                  </button>

                  <span className="w-12 text-center text-lg font-bold text-black">
                    {cantidad}
                  </span>

                  <button
                    type="button"
                    onClick={() => {

                      if (
                        cantidad <
                        stockDisponible
                      ) {
                        setCantidad(
                          cantidad + 1
                        );
                      }

                    }}
                    disabled={
                      cantidad >=
                      stockDisponible
                    }
                    className="w-10 h-10 rounded-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-bold flex items-center justify-center"
                  >
                    <IoAddOutline
                      size={20}
                    />
                  </button>

                </div>

                {stockDisponible > 0 && (

                  <p className="text-gray-500 text-sm mt-2">
                    Máximo disponible:{" "}
                    {stockDisponible}
                  </p>

                )}

              </div>

              {/* BOTONES */}

              <div className="flex justify-end gap-3 mt-7 pt-5 border-t">

                <button
                  onClick={() => {
                    setProductoSeleccionado(
                      null
                    );

                    setTallaSeleccionada(
                      ""
                    );

                    setCantidad(1);
                  }}
                  className="px-5 py-2 border rounded-lg hover:bg-gray-100 text-black"
                >
                  Cancelar
                </button>

                <button
                  onClick={agregarAlCarrito}
                  disabled={
                    stockDisponible <= 0 ||
                    (esProductoConTalla &&
                      !tallaSeleccionada)
                  }
                  className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold flex items-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >

                  <IoCartOutline
                    size={20}
                  />

                  Agregar al carrito

                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </main>
  );
}