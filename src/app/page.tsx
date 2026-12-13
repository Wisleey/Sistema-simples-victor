import { redirect } from "next/navigation";
import { obterSessao } from "@/lib/sessao";

export const dynamic = "force-dynamic";

export default async function PaginaInicial() {
  const sessao = await obterSessao();
  if (sessao.tipo === "ok") {
    redirect(sessao.usuario.papel === "RECEPCAO" ? "/recepcao" : "/medico");
  }
  redirect("/login");
}
