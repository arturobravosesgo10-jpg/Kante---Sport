
import { obtenerSesion } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "./Sidebar";

export default async function SistemaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sesion = await obtenerSesion();

  if (!sesion) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-gray-100 flex print:block print:bg-white">
      <Sidebar />

      <section className="flex-1 min-w-0 w-full pt-16 md:pt-0 print:bg-white">
        {children}
      </section>
    </main>
  );
}
