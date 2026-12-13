import { redirect } from "next/navigation";
import { PainelRecepcao } from "@/app/recepcao/painel";
import { AvisoConfig } from "@/components/aviso";
import { obterSessao } from "@/lib/sessao";

export const dynamic = "force-dynamic";

export default async function PaginaRecepcao() {
  const sessao = await obterSessao();
  if (sessao.tipo === "anonimo") redirect("/login");
  if (sessao.tipo === "ok" && sessao.usuario.papel !== "RECEPCAO") redirect("/medico");
  if (sessao.tipo !== "ok") return <AvisoConfig tipo={sessao.tipo} />;
  return <PainelRecepcao nome={sessao.usuario.nome} />;
}
