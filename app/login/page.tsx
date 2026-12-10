
"use client";

import { useState } from "react";
import {
  IoLockClosedOutline,
  IoPersonOutline,
  IoEyeOutline,
  IoEyeOffOutline,
} from "react-icons/io5";

export default function LoginPage() {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const iniciarSesion = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const respuesta = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ usuario, password }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo iniciar sesión");
        return;
      }

      window.location.href = "/";
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
    } finally {
      setCargando(false);
    }
  };

  
return (
  <main className="login-container">
    <section className="login-panel">
      <div className="login-card">

        <div className="login-logo">
          <div className="login-user-icon">
            <IoPersonOutline />
          </div>
        </div>

        <form className="login-form" onSubmit={iniciarSesion}>
          <div className="input-group">
            <label htmlFor="usuario">Usuario</label>

            <div className="input-wrapper">
              <IoPersonOutline />
              <input
                id="usuario"
                type="text"
                placeholder="Ingresa tu usuario"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">Contraseña</label>

            <div className="input-wrapper">
              <IoLockClosedOutline />
              <input
                id="password"
                type={mostrarPassword ? "text" : "password"}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {mostrarPassword ? <IoEyeOffOutline /> : <IoEyeOutline />}
              </button>
            </div>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button
            type="submit"
            className="login-button"
            disabled={cargando}
          >
            {cargando ? "Verificando..." : "Iniciar sesión"}
          </button>
        </form>

        <p className="login-footer">Kante Sport © 2026</p>
      </div>
    </section>
  </main>
);

}
