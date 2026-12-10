
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  IoHomeOutline,
  IoCubeOutline,
  IoCartOutline,
  IoBarChartOutline,
  IoPeopleOutline,
  IoSettingsOutline,
  IoLogOutOutline,
  IoMenuOutline,
  IoCloseOutline,
} from "react-icons/io5";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [rol, setRol] = useState("");
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    cargarSesion();
  }, []);

  const cargarSesion = async () => {
    try {
      const respuesta = await fetch("/api/sesion");

      if (!respuesta.ok) return;

      const datos = await respuesta.json();
      setRol(datos.rol);
    } catch (error) {
      console.error("Error al cargar sesión:", error);
    }
  };

  useEffect(() => {
    setMenuAbierto(false);
  }, [pathname]);

  const menu = [
    {
      nombre: "Inicio",
      ruta: "/",
      icono: IoHomeOutline,
      administrador: false,
    },
    {
      nombre: "Inventario",
      ruta: "/inventario",
      icono: IoCubeOutline,
      administrador: false,
    },
    {
      nombre: "Ventas",
      ruta: "/ventas",
      icono: IoCartOutline,
      administrador: false,
    },
    {
      nombre: "Reportes",
      ruta: "/reportes",
      icono: IoBarChartOutline,
      administrador: true,
    },
    {
      nombre: "Usuarios",
      ruta: "/usuarios",
      icono: IoPeopleOutline,
      administrador: true,
    },
    {
      nombre: "Ajustes",
      ruta: "/ajustes",
      icono: IoSettingsOutline,
      administrador: true,
    },
  ];

  const estaActivo = (ruta: string) => {
    if (ruta === "/") return pathname === "/";
    return pathname.startsWith(ruta);
  };

  const cerrarSesion = async () => {
    const confirmar = window.confirm(
      "¿Estás seguro de que quieres cerrar sesión?"
    );

    if (!confirmar) return;

    try {
      const respuesta = await fetch("/api/logout", {
        method: "POST",
      });

      if (!respuesta.ok) {
        alert("No se pudo cerrar la sesión");
        return;
      }

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Error al cerrar sesión");
    }
  };

  const enlacesMenu = (
    <>
      {menu
        .filter(
          (item) =>
            !item.administrador || rol === "ADMINISTRADOR"
        )
        .map((item) => {
          const Icono = item.icono;
          const activo = estaActivo(item.ruta);

          return (
            <Link
              key={item.ruta}
              href={item.ruta}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                activo
                  ? "bg-green-600 text-white"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              <Icono size={22} />
              <span>{item.nombre}</span>
            </Link>
          );
        })}
    </>
  );

  const botonCerrarSesion = (
    <button
      onClick={cerrarSesion}
      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-red-600 hover:text-white transition"
    >
      <IoLogOutOutline size={22} />
      <span>Cerrar sesión</span>
    </button>
  );

  return (
    <>
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 h-16 bg-black text-white flex items-center justify-between px-4 shadow-lg">
        <div>
          <h1 className="text-xl font-bold text-green-500">
            KANTE SPORT
          </h1>
          <p className="text-[10px] text-gray-400">
            Sistema de gestión
          </p>
        </div>

        <button
          onClick={() => setMenuAbierto(!menuAbierto)}
          className="p-2 rounded-lg hover:bg-gray-800 transition"
          aria-label="Abrir menú"
        >
          {menuAbierto ? (
            <IoCloseOutline size={28} />
          ) : (
            <IoMenuOutline size={28} />
          )}
        </button>
      </header>

      <aside className="hidden md:flex w-64 shrink-0 bg-black text-white h-screen sticky top-0 flex-col">
        <div className="h-20 flex items-center px-6 border-b border-gray-800">
          <div>
            <h1 className="text-2xl font-bold text-green-500">
              KANTE SPORT
            </h1>
            <p className="text-xs text-gray-400">
              Sistema de gestión
            </p>
          </div>
        </div>

        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {enlacesMenu}
        </nav>

        <div className="p-4 border-t border-gray-800">
          {botonCerrarSesion}
        </div>
      </aside>

      {menuAbierto && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/60"
          onClick={() => setMenuAbierto(false)}
        />
      )}

      <aside
        className={`md:hidden fixed top-16 left-0 bottom-0 z-50 w-72 max-w-[85vw] bg-black text-white flex flex-col shadow-2xl transition-transform duration-300 ${
          menuAbierto
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {enlacesMenu}
        </nav>

        <div className="p-4 border-t border-gray-800">
          {botonCerrarSesion}
        </div>
      </aside>
    </>
  );
}
