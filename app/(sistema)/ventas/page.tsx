import Link from "next/link";
import {
  IoCartOutline,
  IoReceiptOutline,
} from "react-icons/io5";

export default function Ventas() {
  return (
    <main className="min-h-screen bg-gray-100">

      {/* ENCABEZADO */}
      <header className="bg-black text-white px-8 py-5">
        <h1 className="text-2xl font-bold">
          Ventas
        </h1>

        <p className="text-gray-400 text-sm">
          Gestión de ventas de Kante Sport
        </p>
      </header>

      {/* CONTENIDO */}
      <section className="p-8">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">

          {/* NUEVA VENTA */}
          <Link
            href="/ventas/nueva"
            className="bg-white rounded-xl p-7 shadow-sm border hover:shadow-md hover:border-green-500 transition"
          >
            <IoCartOutline
              size={38}
              className="text-green-600 mb-5"
            />

            <h2 className="text-xl font-bold text-gray-800">
              Nueva venta
            </h2>

            <p className="text-gray-500 mt-2">
              Registrar una nueva venta, seleccionar productos
              y confirmar el carrito.
            </p>

            <div className="mt-5 text-green-600 font-semibold">
              Registrar venta →
            </div>
          </Link>

          {/* HISTORIAL */}
          <Link
            href="/ventas/historial"
            className="bg-white rounded-xl p-7 shadow-sm border hover:shadow-md hover:border-green-500 transition"
          >
            <IoReceiptOutline
              size={38}
              className="text-green-600 mb-5"
            />

            <h2 className="text-xl font-bold text-gray-800">
              Historial
            </h2>

            <p className="text-gray-500 mt-2">
              Consultar las ventas realizadas y revisar
              el detalle de cada venta.
            </p>

            <div className="mt-5 text-green-600 font-semibold">
              Ver historial →
            </div>
          </Link>

        </div>

      </section>

    </main>
  );
}