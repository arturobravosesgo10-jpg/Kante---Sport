import { exigirAdministrador } from "@/lib/auth";
import { redirect } from "next/navigation";
import ReportesClient from "./ReportesClient";

export default async function ReportesPage() {
  try {
    await exigirAdministrador();

    return <ReportesClient />;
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