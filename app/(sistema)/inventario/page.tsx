import Link from "next/link";
import {
  IoCubeOutline,
  IoListOutline,
} from "react-icons/io5";

export default function Inventario() {
  return (
    <main className="min-h-screen bg-gray-100">

      {/* ENCABEZADO */}
      <header className="bg-black text-white px-8 py-5">
        <h1 className="text-2xl font-bold">
          Inventario
        </h1>

        <p className="text-gray-400 text-sm">
          Gestión del inventario de Kante Sport
        </p>
      </header>

      {/* CONTENIDO */}
      <section className="p-8">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* PRODUCTOS */}
          <Link
            href="/inventario/productos"
            className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md hover:border-green-500 transition"
          >
            <IoCubeOutline
              size={32}
              className="text-green-600 mb-4"
            />

            <h2 className="text-xl font-bold text-gray-800">
              Productos
            </h2>

            <p className="text-gray-500 mt-2">
              Registrar, editar y consultar productos.
            </p>
          </Link>


          {/* MOVIMIENTOS */}
          <Link
            href="/inventario/movimientos"
            className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md hover:border-green-500 transition"
          >
            <IoListOutline
              size={32}
              className="text-green-600 mb-4"
            />

            <h2 className="text-xl font-bold text-gray-800">
              Movimientos
            </h2>

            <p className="text-gray-500 mt-2">
              Consultar entradas y salidas del inventario.
            </p>
          </Link>

        </div>

      </section>

    </main>
  );
}