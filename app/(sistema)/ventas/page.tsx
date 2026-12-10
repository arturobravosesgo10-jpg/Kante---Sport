
import Link from "next/link";
import {
  IoCartOutline,
  IoReceiptOutline,
} from "react-icons/io5";

export default function Ventas() {
  const opciones = [
    {
      titulo: "Nueva venta",
      descripcion: "Registrar una nueva venta, seleccionar productos y confirmar el carrito.",
      href: "/ventas/nueva",
      icono: IoCartOutline,
      accion: "Registrar venta",
    },
    {
      titulo: "Historial",
      descripcion: "Consultar las ventas realizadas y revisar el detalle de cada operación.",
      href: "/ventas/historial",
      icono: IoReceiptOutline,
      accion: "Ver historial",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-black text-white px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
        <h1 className="text-2xl font-bold">Ventas</h1>
        <p className="text-gray-400 text-sm mt-1">
          Gestión de ventas de Kante Sport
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
