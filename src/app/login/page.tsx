import { redirect } from "next/navigation";
import { FormularioLogin } from "@/app/login/formulario";
import { obterSessao } from "@/lib/sessao";

export const dynamic = "force-dynamic";

export default async function PaginaLogin() {
  const sessao = await obterSessao();
  if (sessao.tipo === "ok") {
    redirect(sessao.usuario.papel === "RECEPCAO" ? "/recepcao" : "/medico");
  }

  const aviso =
    sessao.tipo === "sem-configuracao"
      ? ""
      : sessao.tipo === "sem-banco"
        ? "Não consegui conectar ao banco. Confira as URLs da Neon no arquivo .env."
        : null;

  return <FormularioLogin aviso={aviso} />;
}
