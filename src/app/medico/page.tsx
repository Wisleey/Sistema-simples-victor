import { redirect } from "next/navigation";
import { FilaMedico } from "@/app/medico/fila";
import { AvisoConfig } from "@/components/aviso";
import { obterSessao } from "@/lib/sessao";

export const dynamic = "force-dynamic";

export default async function PaginaMedico() {
  const sessao = await obterSessao();
  if (sessao.tipo === "anonimo") redirect("/login");
  if (sessao.tipo === "ok" && sessao.usuario.papel !== "MEDICO") redirect("/recepcao");
  if (sessao.tipo !== "ok") return <AvisoConfig tipo={sessao.tipo} />;
  return <FilaMedico nome={sessao.usuario.nome} />;
}
