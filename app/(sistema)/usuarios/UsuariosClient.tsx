"use client";

import { useEffect, useState } from "react";
import {
  IoAddOutline,
  IoCreateOutline,
  IoCloseOutline,
  IoCheckmarkCircleOutline,
  IoBanOutline,
} from "react-icons/io5";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<any>(null);

  const [nombre, setNombre] = useState("");
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("VENDEDOR");

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      const respuesta = await fetch("/api/usuarios");
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert(datos.error || "No se pudieron cargar los usuarios");
        return;
      }

      setUsuarios(datos);
    } catch (error) {
      console.error(error);
      alert("Error al conectar con el servidor");
    }
  };

  const limpiarFormulario = () => {
    setNombre("");
    setUsuario("");
    setPassword("");
    setRol("VENDEDOR");
    setUsuarioEditando(null);
  };

  const abrirNuevo = () => {
    limpiarFormulario();
    setMostrarFormulario(true);
  };

  const abrirEditar = (item: any) => {
    setUsuarioEditando(item);
    setNombre(item.nombre);
    setUsuario(item.usuario);
    setPassword("");
    setRol(item.rol);
    setMostrarFormulario(true);
  };

  const guardarUsuario = async () => {
    if (!nombre.trim()) {
      alert("Ingresa el nombre");
      return;
    }

    if (!usuario.trim()) {
      alert("Ingresa el usuario");
      return;
    }

    if (!usuarioEditando && !password) {
      alert("Ingresa una contraseña");
      return;
    }

    try {
      const respuesta = await fetch("/api/usuarios", {
        method: usuarioEditando ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: usuarioEditando?.id,
          nombre: nombre.trim(),
          usuario: usuario.trim(),
          password,
          rol,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert(datos.error || "No se pudo guardar el usuario");
        return;
      }

      alert(
        usuarioEditando
          ? "Usuario actualizado correctamente"
          : "Usuario creado correctamente"
      );

      setMostrarFormulario(false);
      limpiarFormulario();
      await cargarUsuarios();
    } catch (error) {
      console.error(error);
      alert("Error al conectar con el servidor");
    }
  };

  const cambiarEstado = async (item: any, activo: boolean) => {
    const accion = activo ? "activar" : "desactivar";

    const confirmar = window.confirm(
      `¿Estás seguro de ${accion} al usuario "${item.nombre}"?`
    );

    if (!confirmar) return;

    try {
      const respuesta = await fetch(`/api/usuarios/${item.id}/estado`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          activo,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert(datos.error || "No se pudo cambiar el estado");
        return;
      }

      alert(
        activo
          ? "Usuario activado correctamente"
          : "Usuario desactivado correctamente"
      );

      await cargarUsuarios();
    } catch (error) {
      console.error(error);
      alert("Error al conectar con el servidor");
    }
  };

  return (
    <main className="min-h-screen bg-gray-100">

      {/* ================================= */}
      {/* ENCABEZADO */}
      {/* ================================= */}
      <header className="bg-black text-white px-4 py-4 sm:px-6 sm:py-5 md:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">
              Usuarios
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm mt-0.5">
              Gestión de usuarios y roles de Kante Sport
            </p>
          </div>

          <button
            onClick={abrirNuevo}
            className="w-full sm:w-auto bg-green-600 hover:bg-green-700 active:bg-green-800 px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 font-semibold text-sm"
          >
            <IoAddOutline size={20} />
            Nuevo usuario
          </button>
        </div>
      </header>

      {/* ================================= */}
      {/* CONTENIDO */}
      {/* ================================= */}
      <section className="p-4 sm:p-6 md:p-8">

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">

          {usuarios.length === 0 ? (
            <div className="text-center py-12 sm:py-16 text-gray-500 px-4">
              <p className="font-semibold">No hay usuarios registrados</p>
              <p className="text-sm mt-1">
                Crea el primer usuario con el botón de arriba.
              </p>
            </div>
          ) : (
            <>
              {/* ========== VISTA MÓVIL (CARDS) ========== */}
              <div className="md:hidden divide-y">
                {usuarios.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 hover:bg-gray-50 active:bg-gray-100"
                  >
                    {/* Nombre + Estado */}
                    <div className="flex justify-between items-start gap-3 mb-3">
                      <div className="min-w-0">
                        <p className="font-bold text-gray-900 text-base leading-snug">
                          {item.nombre}
                        </p>
                        <p className="text-gray-500 text-sm mt-0.5">
                          @{item.usuario}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          item.activo
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {item.activo ? "ACTIVO" : "INACTIVO"}
                      </span>
                    </div>

                    {/* Rol */}
                    <div className="mb-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                          item.rol === "ADMINISTRADOR"
                            ? "bg-black text-white"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {item.rol}
                      </span>
                    </div>

                    {/* Acciones */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => abrirEditar(item)}
                        className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-800 px-3 py-2.5 rounded-lg text-sm font-medium"
                      >
                        <IoCreateOutline size={18} />
                        Editar
                      </button>

                      {item.activo ? (
                        <button
                          onClick={() => cambiarEstado(item, false)}
                          className="flex-1 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 active:bg-red-200 text-red-700 px-3 py-2.5 rounded-lg text-sm font-medium"
                        >
                          <IoBanOutline size={18} />
                          Desactivar
                        </button>
                      ) : (
                        <button
                          onClick={() => cambiarEstado(item, true)}
                          className="flex-1 flex items-center justify-center gap-2 bg-green-50 hover:bg-green-100 active:bg-green-200 text-green-700 px-3 py-2.5 rounded-lg text-sm font-medium"
                        >
                          <IoCheckmarkCircleOutline size={18} />
                          Activar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* ========== VISTA DESKTOP (TABLA) ========== */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-black text-white">
                    <tr>
                      <th className="text-left px-6 py-4 text-sm font-semibold">
                        Nombre
                      </th>
                      <th className="text-left px-6 py-4 text-sm font-semibold">
                        Usuario
                      </th>
                      <th className="text-left px-6 py-4 text-sm font-semibold">
                        Rol
                      </th>
                      <th className="text-left px-6 py-4 text-sm font-semibold">
                        Estado
                      </th>
                      <th className="text-center px-6 py-4 text-sm font-semibold">
                        Acciones
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {usuarios.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t hover:bg-gray-50"
                      >
                        <td className="px-6 py-4 font-semibold text-gray-900">
                          {item.nombre}
                        </td>

                        <td className="px-6 py-4 text-gray-700">
                          {item.usuario}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              item.rol === "ADMINISTRADOR"
                                ? "bg-black text-white"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {item.rol}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              item.activo
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {item.activo ? "ACTIVO" : "INACTIVO"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              onClick={() => abrirEditar(item)}
                              className="text-gray-600 hover:text-green-600 transition"
                              title="Editar usuario"
                            >
                              <IoCreateOutline size={20} />
                            </button>

                            {item.activo ? (
                              <button
                                onClick={() => cambiarEstado(item, false)}
                                className="text-red-600 hover:text-red-800 transition"
                                title="Desactivar usuario"
                              >
                                <IoBanOutline size={20} />
                              </button>
                            ) : (
                              <button
                                onClick={() => cambiarEstado(item, true)}
                                className="text-green-600 hover:text-green-800 transition"
                                title="Activar usuario"
                              >
                                <IoCheckmarkCircleOutline size={20} />
                              </button>
                            )}
                          </div>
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
      {/* MODAL FORMULARIO */}
      {/* ================================= */}
      {mostrarFormulario && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-xl shadow-xl w-full max-w-lg max-h-[92vh] overflow-y-auto">

            {/* TITULO */}
            <div className="bg-black text-white px-4 py-4 sm:px-6 sm:py-4 rounded-t-2xl sm:rounded-t-xl flex justify-between items-center sticky top-0 z-10">
              <div>
                <h2 className="text-lg sm:text-xl font-bold">
                  {usuarioEditando ? "Editar usuario" : "Nuevo usuario"}
                </h2>
                <p className="text-gray-400 text-xs sm:text-sm">
                  {usuarioEditando
                    ? "Modificar información"
                    : "Registrar usuario"}
                </p>
              </div>

              <button
                onClick={() => {
                  setMostrarFormulario(false);
                  limpiarFormulario();
                }}
                className="text-gray-300 hover:text-white p-1"
              >
                <IoCloseOutline size={28} />
              </button>
            </div>

            {/* CAMPOS */}
            <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-gray-800">
                  Nombre completo
                </label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Juan Pérez"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-black outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5 text-gray-800">
                  Usuario
                </label>
                <input
                  type="text"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  placeholder="Ej: juan"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-black outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5 text-gray-800">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    usuarioEditando
                      ? "Dejar vacío para mantener"
                      : "Contraseña"
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-black outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5 text-gray-800">
                  Rol
                </label>
                <select
                  value={rol}
                  onChange={(e) => setRol(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-black outline-none focus:ring-2 focus:ring-green-500 text-sm bg-white"
                >
                  <option value="VENDEDOR">VENDEDOR</option>
                  <option value="ADMINISTRADOR">ADMINISTRADOR</option>
                </select>
              </div>
            </div>

            {/* BOTONES */}
            <div className="px-4 py-4 sm:px-6 border-t flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
              <button
                onClick={() => {
                  setMostrarFormulario(false);
                  limpiarFormulario();
                }}
                className="w-full sm:w-auto px-5 py-2.5 border rounded-lg hover:bg-gray-100 text-sm font-medium"
              >
                Cancelar
              </button>

              <button
                onClick={guardarUsuario}
                className="w-full sm:w-auto px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold text-sm"
              >
                Guardar usuario
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}