import bcrypt from "bcryptjs";
import { DURACAO_SEGUNDOS, NOME_COOKIE, opcoesCookie } from "@/lib/cookie";
import { barrarOrigem, CorpoInvalido, json, lerCorpo } from "@/lib/http";
import { anotarCadastro, cadastroBloqueado } from "@/lib/limite";
import { obterPrisma } from "@/lib/prisma";
import { assinar, segredoConfigurado } from "@/lib/token";
import { esquemaCadastro } from "@/lib/validacao";

export const runtime = "nodejs";

const EMAIL_EM_USO = "Este e-mail já tem conta. Entre com ele.";

export async function POST(req: Request) {
  const origem = barrarOrigem(req);
  if (origem) return origem;

  try {
    const validado = esquemaCadastro.safeParse(await lerCorpo(req));
    if (!validado.success) {
      return json({ erro: validado.error.issues[0]?.message ?? "Confira os dados." }, 400);
    }
    if (!segredoConfigurado()) {
      return json(
        { erro: "Falta o JWT_SECRET no arquivo .env. Use um segredo com pelo menos 32 caracteres." },
        503,
      );
    }
    if (cadastroBloqueado()) {
      return json({ erro: "Muitos cadastros seguidos. Espere 15 minutos e tente de novo." }, 429);
    }
    anotarCadastro();

    const { nome, email, senha, papel } = validado.data;
    const prisma = obterPrisma();
    const existente = await prisma.usuario.findUnique({ where: { email }, select: { id: true } });
    if (existente) return json({ erro: EMAIL_EM_USO }, 409);

    const senhaHash = await bcrypt.hash(senha, 12);
    const usuario = await prisma.usuario.create({ data: { nome, email, senhaHash, papel } });

    const sessao = await prisma.sessao.create({
      data: { usuarioId: usuario.id, expiraEm: new Date(Date.now() + DURACAO_SEGUNDOS * 1000) },
    });
    const token = await assinar({ sub: usuario.id, sid: sessao.id, papel: usuario.papel, nome: usuario.nome });

    const resposta = json({ nome: usuario.nome, papel: usuario.papel }, 201);
    resposta.cookies.set(NOME_COOKIE, token, opcoesCookie());
    return resposta;
  } catch (erro) {
    if (erro instanceof CorpoInvalido) return json({ erro: erro.message }, 400);
    if ((erro as { code?: string } | null)?.code === "P2002") return json({ erro: EMAIL_EM_USO }, 409);
    return json(
      { erro: "Não consegui criar a conta. Confira o JWT_SECRET e as URLs da Neon no arquivo .env." },
      503,
    );
  }
}
