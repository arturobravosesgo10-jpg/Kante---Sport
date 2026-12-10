"use client";


import { useEffect, useState } from "react";
import {
  IoAddOutline,
  IoSearchOutline,
  IoCreateOutline,
  IoCloseOutline,
  IoCheckmarkCircleOutline,
  IoBanOutline,
} from "react-icons/io5";

export default function Productos() {

    const [productos, setProductos] = useState<any[]>([]);
    const [busqueda, setBusqueda] = useState("");
    const [filtro, setFiltro] = useState("TODOS");
    const [mostrarNuevoStock, setMostrarNuevoStock] = useState(false);
    const [mostrarAgregarStock, setMostrarAgregarStock] = useState(false);
    const [tallaAgregar, setTallaAgregar] = useState("");
    const [cantidadAgregar, setCantidadAgregar] = useState("");
    useEffect(() => {
      cargarProductos();
    }, []);

    const cargarProductos = async () => {
      try {
        const respuesta = await fetch("/api/productos");
        const datos = await respuesta.json();

        console.log("PRODUCTOS RECIBIDOS:", datos);

        setProductos(datos);
      } catch (error) {
        console.error("Error al cargar productos:", error);
      }
    };

    const cambiarEstadoProducto = async (
      producto: any,
      nuevoEstado: "ACTIVO" | "INACTIVO"
    ) => {
      const accion =
        nuevoEstado === "ACTIVO" ? "activar" : "desactivar";

      const confirmar = window.confirm(
        `¿Estás seguro de ${accion} el producto "${producto.nombre}"?`
      );

      if (!confirmar) return;

      try {
        const respuesta = await fetch(
          `/api/productos/${producto.id}/estado`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              estado: nuevoEstado,
            }),
          }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          alert(datos.error || "No se pudo cambiar el estado");
          return;
        }

        alert(
          nuevoEstado === "ACTIVO"
            ? "Producto activado correctamente"
            : "Producto desactivado correctamente"
        );

        await cargarProductos();
      } catch (error) {
        console.error(error);
        alert("Error al conectar con el servidor");
      }
    };
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [productoEditando, setProductoEditando] = useState<any>(null);

  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [marca, setMarca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precioCompra, setPrecioCompra] = useState("");
  const [precioVenta, setPrecioVenta] = useState("");

  const [tallas, setTallas] = useState<
  { talla: string; cantidad: number }[]
  >([]);

  const [motivo, setMotivo] = useState("");
  const [tallaNueva, setTallaNueva] = useState("");
  const [cantidadNueva, setCantidadNueva] = useState("");


  const guardarProducto = async () => {
    try {
      const respuesta = await fetch("/api/productos", {
        method: productoEditando ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: productoEditando?.id,
          codigo,
          nombre,
          marca,
          categoria,
          descripcion,
          precioCompra,
          precioVenta,
          tallas,
          motivo,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert(datos.error || "Error al guardar el producto");
        return;
      }

      alert("Producto guardado correctamente");
      await cargarProductos();

      setCodigo("");
      setNombre("");
      setMarca("");
      setCategoria("");
      setDescripcion("");
      setPrecioCompra("");
      setPrecioVenta("");
      setProductoEditando(null);
      setMostrarFormulario(false);
      setTallas([]);
      setTallaNueva("");
      setCantidadNueva("");

    } catch (error) {
      console.error(error);
      alert("Error al conectar con el servidor");
    }
  };

  return (
    <main className="min-h-screen bg-gray-100">

      {/* Encabezado */}
      <header className="bg-black text-white px-4 py-4 sm:px-6 sm:py-5 lg:px-8 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Productos</h1>
          <p className="text-gray-400 text-sm">
            Gestión de productos de Kante Sport
          </p>
        </div>

        <button
          onClick={() => {
            setProductoEditando(null);
            setCodigo("");
            setNombre("");
            setMarca("");
            setCategoria("");
            setDescripcion("");
            setPrecioCompra("");
            setPrecioVenta("");
            setTallas([]);
            setTallaNueva("");
            setCantidadNueva("");

            setMostrarFormulario(true);
          }}
          className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg flex items-center justify-center gap-2 font-semibold w-full sm:w-auto"
        >
          <IoAddOutline size={22} />
          Nuevo producto
        </button>
      </header>

      {/* Contenido */}
      <section className="p-4 sm:p-6 lg:p-8">

        {/* Filtros de estado */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm mb-4">
          <div className="flex flex-wrap gap-2">

            <button
              onClick={() => setFiltro("TODOS")}
              className={`px-5 py-2.5 rounded-lg font-semibold transition ${
                filtro === "TODOS"
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Todos
            </button>

            <button
              onClick={() => setFiltro("ACTIVO")}
              className={`px-5 py-2.5 rounded-lg font-semibold transition ${
                filtro === "ACTIVO"
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Activos
            </button>

            <button
              onClick={() => setFiltro("INACTIVO")}
              className={`px-5 py-2.5 rounded-lg font-semibold transition ${
                filtro === "INACTIVO"
                  ? "bg-red-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Inactivos
            </button>

          </div>
        </div>

        {/* Buscador */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm mb-6">
          <div className="flex items-center gap-3 border rounded-lg px-4 py-2">
            <IoSearchOutline size={22} className="text-gray-500" />

            <input
              type="text"
              placeholder="Buscar por nombre, código o marca..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full outline-none text-black placeholder:text-gray-500"
            />
          </div>
        </div>

        {/* Tabla */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-black text-white">
              <tr>
                <th className="text-left px-6 py-4">Código</th>
                <th className="text-left px-6 py-4">Producto</th>
                <th className="text-left px-6 py-4">Marca</th>
                <th className="text-left px-6 py-4">Categoría</th>
                <th className="text-left px-6 py-4">Stock</th>
                <th className="text-left px-6 py-4">Precio</th>
                <th className="text-left px-6 py-4">Estado</th>
                <th className="text-center px-6 py-4">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {productos.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-gray-500">
                    No hay productos registrados
                  </td>
                </tr>
                ) : (
                productos
                  .filter((producto) =>
                    filtro === "TODOS" || producto.estado === filtro
                  )
                  .filter((producto) =>
                    `${producto.nombre} ${producto.codigo} ${producto.marca || ""}`
                      .toLowerCase()
                      .includes(busqueda.toLowerCase())
                  ).map((producto) => {
                  const stockTotal =
                    producto.stocks?.reduce(
                      (total: number, stock: any) => total + Number(stock.cantidad),
                      0
                    ) || 0;

                  return (
                    <tr key={producto.id} className="border-t hover:bg-gray-50">
                    <td className="px-6 py-4">{producto.codigo}</td>
                    <td className="px-6 py-4 font-semibold">{producto.nombre}</td>
                    <td className="px-6 py-4">{producto.marca || "-"}</td>
                    <td className="px-6 py-4">{producto.categoria}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          stockTotal === 0
                            ? "bg-red-100 text-red-700"
                            : stockTotal <= 5
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {stockTotal} unidades
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      Bs. {Number(producto.precioVenta).toFixed(2)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          producto.estado === "ACTIVO"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {producto.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-3">

                        {/* EDITAR */}
                        <button
                          onClick={() => {
                            setProductoEditando(producto);
                            setCodigo(producto.codigo);
                            setNombre(producto.nombre);
                            setMarca(producto.marca || "");
                            setCategoria(producto.categoria);
                            setDescripcion(producto.descripcion || "");
                            setPrecioCompra(producto.precioCompra);
                            setPrecioVenta(producto.precioVenta);

                            setTallas(
                              (producto.stocks || []).map((stock: any) => ({
                                talla: stock.talla ?? "GENERAL",
                                cantidad: stock.cantidad,
                              }))
                            );

                            setTallaNueva("");
                            setCantidadNueva("");

                            setMostrarFormulario(true);
                          }}
                          className="text-gray-600 hover:text-green-600"
                          title="Editar producto"
                        >
                          <IoCreateOutline size={20} />
                        </button>

                        {/* ACTIVAR / DESACTIVAR */}
                        {producto.estado === "ACTIVO" ? (
                          <button
                            onClick={() =>
                              cambiarEstadoProducto(producto, "INACTIVO")
                            }
                            className="text-red-600 hover:text-red-800"
                            title="Desactivar producto"
                          >
                            <IoBanOutline size={20} />
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              cambiarEstadoProducto(producto, "ACTIVO")
                            }
                            className="text-green-600 hover:text-green-800"
                            title="Activar producto"
                          >
                            <IoCheckmarkCircleOutline size={20} />
                          </button>
                        )}

                      </div>
                    </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          </div>
        </div>

      </section>

      {/* FORMULARIO */}
      {mostrarFormulario && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">

          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            
            {/* Título */}
            <div className="bg-black text-white px-6 py-4 rounded-t-xl flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">
                  {productoEditando ? "Editar producto" : "Nuevo producto"}
                </h2>
                <p className="text-gray-400 text-sm">
                  {productoEditando
                    ? "Modificar información del producto"
                    : "Registrar producto en Kante Sport"}
                </p>
              </div>

              <button
                onClick={() => setMostrarFormulario(false)}
                className="text-gray-300 hover:text-white"
              >
                <IoCloseOutline size={28} />
              </button>
            </div>

            {/* Campos */}
            <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Código
                </label>
                <input
                  type="text"
                  placeholder="Ej: ZAP-001"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  placeholder="Ej: Adidas Predator"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Marca
                </label>
                <input
                  type="text"
                  placeholder="Ej: Adidas"
                  value={marca}
                  onChange={(e) => setMarca(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Categoría
                </label>

                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Seleccionar categoría</option>
                  <option>Zapatillas</option>
                  <option>Chuteras</option>
                  <option>Futsal</option>
                  <option>Pelotas</option>
                  <option>Poleras</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Precio de compra
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={precioCompra}
                  onChange={(e) => setPrecioCompra(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Precio de venta
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={precioVenta}
                  onChange={(e) => setPrecioVenta(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div className="col-span-1 sm:col-span-2">
                <label className="block text-sm font-semibold mb-1">
                  Descripción
                </label>

                <textarea
                  placeholder="Descripción del producto..."
                  rows={3}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>


             {/* STOCK */}
            <div className="col-span-2 w-full">

              {/* Encabezado */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full mb-4">
                <h3 className="text-lg font-bold text-black">
                  Stock actual
                </h3>

                <div className="flex flex-wrap gap-2 sm:ml-auto">
                  <button
                    type="button"
                    onClick={() => setMostrarNuevoStock(true)}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2"
                  >
                    <IoAddOutline size={20} />
                    Nuevo
                  </button>

                  <button
                    type="button"
                    onClick={() => setMostrarAgregarStock(true)}
                    className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2"
                  >
                    <IoAddOutline size={20} />
                    Agregar
                  </button>
                </div>
              </div>

              {mostrarNuevoStock && (
                <div className="border rounded-lg p-4 mb-4 bg-gray-50">
                  <h4 className="font-bold text-black mb-4">
                    Nueva talla
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Talla
                      </label>

                      {categoria === "Poleras" ? (
                        <select
                          value={tallaNueva}
                          onChange={(e) => setTallaNueva(e.target.value)}
                          className="w-full border rounded-lg px-3 py-2 text-black"
                        >
                          <option value="">Seleccionar talla</option>
                          <option value="S">S</option>
                          <option value="M">M</option>
                          <option value="L">L</option>
                          <option value="XL">XL</option>
                          <option value="XXL">XXL</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={tallaNueva}
                          onChange={(e) => setTallaNueva(e.target.value)}
                          placeholder="Ej. 43"
                          className="w-full border rounded-lg px-3 py-2"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Cantidad inicial
                      </label>

                      <input
                        type="number"
                        min="1"
                        value={cantidadNueva}
                        onChange={(e) => setCantidadNueva(e.target.value)}
                        placeholder="Ej. 4"
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>

                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-4">

                    <button
                      type="button"
                      onClick={() => {
                        setMostrarNuevoStock(false);
                        setTallaNueva("");
                        setCantidadNueva("");
                      }}
                      className="px-4 py-2 rounded-lg border font-semibold"
                    >
                      Cancelar
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        if (!productoEditando) {
                          alert("No hay un producto seleccionado");
                          return;
                        }

                        if (!tallaNueva.trim()) {
                          alert("Ingresa una talla");
                          return;
                        }

                        if (!cantidadNueva || Number(cantidadNueva) <= 0) {
                          alert("Ingresa una cantidad válida");
                          return;
                        }

                        const respuesta = await fetch("/api/stock/nuevo", {
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                          },
                          body: JSON.stringify({
                            productoId: productoEditando.id,
                            talla: tallaNueva.trim(),
                            cantidad: Number(cantidadNueva),
                          }),
                        });

                        const datos = await respuesta.json();

                        if (!respuesta.ok) {
                          alert(datos.error || "No se pudo guardar el stock");
                          return;
                        }

                        alert("Nueva talla agregada correctamente");

                        setMostrarNuevoStock(false);
                        setTallaNueva("");
                        setCantidadNueva("");

                        await cargarProductos();

                        const productoActualizado = productos.find(
                          (producto) => producto.id === productoEditando.id
                        );

                        if (productoActualizado) {
                          setTallas(
                            productoActualizado.stocks.map((stock: any) => ({
                              talla: stock.talla ?? "GENERAL",
                              cantidad: stock.cantidad,
                            }))
                          );
                        }
                      }}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold"
                    >
                      Guardar
                    </button>

                  </div>
                </div>
                            )}

              {/* FORMULARIO AGREGAR STOCK */}
              {mostrarAgregarStock && (
                <div className="border rounded-lg p-4 mb-4 bg-gray-50">
                  <h4 className="font-bold text-black mb-4">
                    Agregar stock
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Talla
                      </label>

                      <select
                        value={tallaAgregar}
                        onChange={(e) => setTallaAgregar(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 text-black"
                      >
                        <option value="">
                          Seleccionar talla
                        </option>

                        {tallas.map((item) => (
                          <option
                            key={item.talla}
                            value={item.talla}
                          >
                            Talla {item.talla} — Stock actual: {item.cantidad}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Cantidad a agregar
                      </label>

                      <input
                        type="number"
                        min="1"
                        value={cantidadAgregar}
                        onChange={(e) =>
                          setCantidadAgregar(e.target.value)
                        }
                        placeholder="Ej. 5"
                        className="w-full border rounded-lg px-3 py-2 text-black"
                      />
                    </div>

                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-4">

                    <button
                      type="button"
                      onClick={() => {
                        setMostrarAgregarStock(false);
                        setTallaAgregar("");
                        setCantidadAgregar("");
                      }}
                      className="px-4 py-2 rounded-lg border font-semibold"
                    >
                      Cancelar
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        if (!productoEditando) {
                          alert("No hay un producto seleccionado");
                          return;
                        }

                        if (!tallaAgregar) {
                          alert("Selecciona una talla");
                          return;
                        }

                        if (!cantidadAgregar || Number(cantidadAgregar) <= 0) {
                          alert("Ingresa una cantidad válida");
                          return;
                        }

                        const respuesta = await fetch("/api/stock/agregar", {
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                          },
                          body: JSON.stringify({
                            productoId: productoEditando.id,
                            talla: tallaAgregar,
                            cantidad: Number(cantidadAgregar),
                            motivo: motivo || "Agregado de stock",
                          }),
                        });

                        const datos = await respuesta.json();

                        if (!respuesta.ok) {
                          alert(datos.error || "No se pudo agregar el stock");
                          return;
                        }

                        alert("Stock agregado correctamente");

                        setMostrarAgregarStock(false);
                        setTallaAgregar("");
                        setCantidadAgregar("");

                        await cargarProductos();
                      }}
                      className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded-lg font-semibold"
                    >
                      Agregar stock
                    </button>

                  </div>
                </div>
              )}

              {/* LISTA DE STOCK */}
              <div className="w-full space-y-2">
                {tallas.length === 0 ? (
                  <p className="text-gray-500 text-sm">
                    No hay stock registrado todavía.
                  </p>
                ) : (
                  tallas.map((item) => (
                    <div
                      key={item.talla}
                      className="w-full flex items-center justify-between border rounded-lg px-4 py-3 bg-gray-50"
                    >
                      <span className="font-semibold text-black">
                        {item.talla === "GENERAL"
                          ? "Stock general"
                          : `Talla ${item.talla}`}
                      </span>

                      <span className="font-bold text-black">
                        {item.cantidad}
                      </span>
                    </div>
                  ))
                )}
              </div>

            </div>
             {/* MOTIVO DEL CAMBIO DE STOCK */}
              {productoEditando && (
                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-sm font-semibold mb-1">
                    Motivo del cambio de stock
                  </label>

                  <input
                    type="text"
                    placeholder="Ej: Nueva compra"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              )}


            </div>
            {/* Botones */}
            <div className="px-4 sm:px-6 py-4 border-t flex flex-col-reverse sm:flex-row justify-end gap-3">

              <button
                onClick={() => setMostrarFormulario(false)}
                className="px-5 py-2 border rounded-lg hover:bg-gray-100 w-full sm:w-auto"
              >
                Cancelar
              </button>

              <button
                onClick={guardarProducto}
                className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold w-full sm:w-auto"
              >
                Guardar producto
              </button>

            </div>

          </div>
        </div>
      )}

    </main>
  );
}