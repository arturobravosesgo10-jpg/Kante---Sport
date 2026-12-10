
import Link from "next/link";
import {
  IoCubeOutline,
  IoListOutline,
} from "react-icons/io5";

export default function Inventario() {
  const opciones = [
    {
      titulo: "Productos",
      descripcion: "Registrar, editar y consultar los productos disponibles en Kante Sport.",
      href: "/inventario/productos",
      icono: IoCubeOutline,
      accion: "Administrar productos",
    },
    {
      titulo: "Movimientos",
      descripcion: "Consultar las entradas y salidas de productos del inventario.",
      href: "/inventario/movimientos",
      icono: IoListOutline,
      accion: "Ver movimientos",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-black text-white px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
        <h1 className="text-2xl font-bold">Inventario</h1>
        <p className="text-gray-400 text-sm mt-1">
          Gestión del inventario de Kante Sport
        </p>
      </header>

      <section className="p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
          {opciones.map((opcion) => {
            const Icono = opcion.icono;

            return (
              <Link
                key={opcion.href}
                href={opcion.href}
                className="group bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md hover:border-green-500 transition-all duration-200 flex flex-col min-h-[220px]"
              >
                <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-5 group-hover:bg-green-100 transition">
                  <Icono size={27} className="text-green-600" />
                </div>

                <h2 className="text-xl font-bold text-gray-900">
                  {opcion.titulo}
                </h2>

                <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                  {opcion.descripcion}
                </p>

                <div className="mt-auto pt-5 text-green-600 font-semibold text-sm">
                  {opcion.accion} →
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
