import { exigirAdministrador } from "@/lib/auth";
import { redirect } from "next/navigation";
import UsuariosClient from "./UsuariosClient";

export default async function UsuariosPage() {
  try {
    await exigirAdministrador();

    return <UsuariosClient />;
  } catch (error) {
    if (error instanceof Error && error.message === "NO_AUTENTICADO") {
      redirect("/login");
    }

    if (error instanceof Error && error.message === "NO_AUTORIZADO") {
      redirect("/");
    }

    redirect("/");
  }
}