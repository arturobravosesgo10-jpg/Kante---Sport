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

  const cambiarEstado = async (
    item: any,
    activo: boolean
  ) => {
    const accion = activo ? "activar" : "desactivar";

    const confirmar = window.confirm(
      `¿Estás seguro de ${accion} al usuario "${item.nombre}"?`
    );

    if (!confirmar) return;

    try {
      const respuesta = await fetch(
        `/api/usuarios/${item.id}/estado`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            activo,
          }),
        }
      );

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

      {/* ENCABEZADO */}
      <header className="bg-black text-white px-8 py-5 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">
            Usuarios
          </h1>

          <p className="text-gray-400 text-sm">
            Gestión de usuarios y roles de Kante Sport
          </p>
        </div>

        <button
          onClick={abrirNuevo}
          className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold"
        >
          <IoAddOutline size={22} />
          Nuevo usuario
        </button>
      </header>

      {/* CONTENIDO */}
      <section className="p-8">

        {/* TABLA */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">

          <table className="w-full">

            <thead className="bg-black text-white">
              <tr>
                <th className="text-left px-6 py-4">
                  Nombre
                </th>

                <th className="text-left px-6 py-4">
                  Usuario
                </th>

                <th className="text-left px-6 py-4">
                  Rol
                </th>

                <th className="text-left px-6 py-4">
                  Estado
                </th>

                <th className="text-center px-6 py-4">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody>

              {usuarios.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-12 text-gray-500"
                  >
                    No hay usuarios registrados
                  </td>
                </tr>
              ) : (
                usuarios.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t hover:bg-gray-50"
                  >

                    <td className="px-6 py-4 font-semibold">
                      {item.nombre}
                    </td>

                    <td className="px-6 py-4">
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
                        {item.activo
                          ? "ACTIVO"
                          : "INACTIVO"}
                      </span>
                    </td>

                    <td className="px-6 py-4">

                      <div className="flex items-center justify-center gap-3">

                        {/* EDITAR */}
                        <button
                          onClick={() =>
                            abrirEditar(item)
                          }
                          className="text-gray-600 hover:text-green-600"
                          title="Editar usuario"
                        >
                          <IoCreateOutline size={20} />
                        </button>

                        {/* ESTADO */}
                        {item.activo ? (
                          <button
                            onClick={() =>
                              cambiarEstado(
                                item,
                                false
                              )
                            }
                            className="text-red-600 hover:text-red-800"
                            title="Desactivar usuario"
                          >
                            <IoBanOutline size={20} />
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              cambiarEstado(
                                item,
                                true
                              )
                            }
                            className="text-green-600 hover:text-green-800"
                            title="Activar usuario"
                          >
                            <IoCheckmarkCircleOutline
                              size={20}
                            />
                          </button>
                        )}

                      </div>

                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </section>

      {/* FORMULARIO */}
      {mostrarFormulario && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">

            {/* TITULO */}
            <div className="bg-black text-white px-6 py-4 rounded-t-xl flex justify-between items-center">

              <div>
                <h2 className="text-xl font-bold">
                  {usuarioEditando
                    ? "Editar usuario"
                    : "Nuevo usuario"}
                </h2>

                <p className="text-gray-400 text-sm">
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
                className="text-gray-300 hover:text-white"
              >
                <IoCloseOutline size={28} />
              </button>

            </div>

            {/* CAMPOS */}
            <div className="p-6 space-y-5">

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Nombre completo
                </label>

                <input
                  type="text"
                  value={nombre}
                  onChange={(e) =>
                    setNombre(e.target.value)
                  }
                  placeholder="Ej: Juan Pérez"
                  className="w-full border rounded-lg px-3 py-2 text-black outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Usuario
                </label>

                <input
                  type="text"
                  value={usuario}
                  onChange={(e) =>
                    setUsuario(e.target.value)
                  }
                  placeholder="Ej: juan"
                  className="w-full border rounded-lg px-3 py-2 text-black outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Contraseña
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder={
                    usuarioEditando
                      ? "Dejar vacío para mantener"
                      : "Contraseña"
                  }
                  className="w-full border rounded-lg px-3 py-2 text-black outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Rol
                </label>

                <select
                  value={rol}
                  onChange={(e) =>
                    setRol(e.target.value)
                  }
                  className="w-full border rounded-lg px-3 py-2 text-black outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="VENDEDOR">
                    VENDEDOR
                  </option>

                  <option value="ADMINISTRADOR">
                    ADMINISTRADOR
                  </option>
                </select>
              </div>

            </div>

            {/* BOTONES */}
            <div className="px-6 py-4 border-t flex justify-end gap-3">

              <button
                onClick={() => {
                  setMostrarFormulario(false);
                  limpiarFormulario();
                }}
                className="px-5 py-2 border rounded-lg hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                onClick={guardarUsuario}
                className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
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