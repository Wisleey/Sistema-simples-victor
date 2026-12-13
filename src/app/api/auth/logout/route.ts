import { NOME_COOKIE, opcoesCookie } from "@/lib/cookie";
import { barrarOrigem, json } from "@/lib/http";
import { obterPrisma } from "@/lib/prisma";
import { obterSessao } from "@/lib/sessao";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const origem = barrarOrigem(req);
  if (origem) return origem;

  const sessao = await obterSessao();
  if (sessao.tipo === "ok") {
    await obterPrisma()
      .sessao.update({ where: { id: sessao.usuario.sid }, data: { revogada: true } })
      .catch(() => undefined);
  }

  const resposta = json({ ok: true });
  resposta.cookies.set(NOME_COOKIE, "", { ...opcoesCookie(), maxAge: 0 });
  return resposta;
}
