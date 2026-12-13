import "server-only";
import { cookies } from "next/headers";
import type { Papel } from "@/lib/tipos";
import { NOME_COOKIE } from "@/lib/cookie";
import { ConfiguracaoError, json } from "@/lib/http";
import { obterPrisma } from "@/lib/prisma";
import { segredoConfigurado, verificar } from "@/lib/token";

export type UsuarioSessao = {
  id: string;
  sid: string;
  nome: string;
  email: string;
  papel: Papel;
};

export type ResultadoSessao =
  | { tipo: "ok"; usuario: UsuarioSessao }
  | { tipo: "anonimo" }
  | { tipo: "sem-configuracao" }
  | { tipo: "sem-banco" };

export async function obterSessao(): Promise<ResultadoSessao> {
  if (!segredoConfigurado()) return { tipo: "sem-configuracao" };
  const token = (await cookies()).get(NOME_COOKIE)?.value;
  if (!token) return { tipo: "anonimo" };
  const payload = await verificar(token);
  if (!payload) return { tipo: "anonimo" };

  try {
    const sessao = await obterPrisma().sessao.findUnique({
      where: { id: payload.sid },
      include: { usuario: true },
    });
    if (
      !sessao ||
      sessao.revogada ||
      sessao.expiraEm.getTime() <= Date.now() ||
      sessao.usuarioId !== payload.sub ||
      !sessao.usuario.ativo ||
      sessao.usuario.papel !== payload.papel
    ) {
      return { tipo: "anonimo" };
    }
    return {
      tipo: "ok",
      usuario: {
        id: sessao.usuario.id,
        sid: sessao.id,
        nome: sessao.usuario.nome,
        email: sessao.usuario.email,
        papel: sessao.usuario.papel,
      },
    };
  } catch (erro) {
    if (erro instanceof ConfiguracaoError) return { tipo: "sem-configuracao" };
    return { tipo: "sem-banco" };
  }
}

export async function exigirApi(papel?: Papel) {
  const sessao = await obterSessao();
  if (sessao.tipo === "ok") {
    if (papel && sessao.usuario.papel !== papel) {
      return { resposta: json({ erro: "Você não tem acesso a esta ação." }, 403) };
    }
    return { usuario: sessao.usuario };
  }
  if (sessao.tipo === "anonimo") {
    return { resposta: json({ erro: "Sessão expirada. Entre de novo." }, 401) };
  }
  if (sessao.tipo === "sem-configuracao") {
    return {
      resposta: json(
        { erro: "Falta o JWT_SECRET no arquivo .env. Use um segredo com pelo menos 32 caracteres." },
        503,
      ),
    };
  }
  return {
    resposta: json(
      { erro: "Não consegui conectar ao banco. Confira as URLs da Neon no arquivo .env." },
      503,
    ),
  };
}
