import { exigirAdministrador } from "@/lib/auth";
import { redirect } from "next/navigation";
import ReporteAnualClient from "./ReporteAnualClient";

export default async function ReporteAnualPage() {
  try {
    await exigirAdministrador();

    return <ReporteAnualClient />;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "NO_AUTENTICADO"
    ) {
      redirect("/login");
    }

    if (
      error instanceof Error &&
      error.message === "NO_AUTORIZADO"
    ) {
      redirect("/");
    }

    redirect("/");
  }
}