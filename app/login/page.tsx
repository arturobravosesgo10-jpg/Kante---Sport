"use client";

import { useState } from "react";
import { IoLockClosedOutline, IoPersonOutline } from "react-icons/io5";

export default function LoginPage() {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");

  return (
    <main className="login-container">
      <div className="login-card">

        <div className="login-logo">
          <div className="logo-icon">K</div>
          <h1>Kante Sport</h1>
          <p>Sistema de gestión</p>
        </div>

        <form
            className="login-form"
            onSubmit={async (e) => {
                e.preventDefault();

                const respuesta = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    usuario,
                    password,
                }),
                });

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                alert(datos.error);
                return;
                }

                window.location.href = "/";
            }}
            >

          <div className="input-group">
            <label>Usuario</label>

            <div className="input-wrapper">
              <IoPersonOutline />
              <input
                type="text"
                placeholder="Ingresa tu usuario"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Contraseña</label>

            <div className="input-wrapper">
              <IoLockClosedOutline />
              <input
                type="password"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="login-button">
            Iniciar sesión
          </button>

        </form>

        <p className="login-footer">
          Kante Sport © 2026
        </p>

      </div>
    </main>
  );
}