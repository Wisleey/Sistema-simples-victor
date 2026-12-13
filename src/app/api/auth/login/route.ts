import bcrypt from "bcryptjs";
import { barrarOrigem, CorpoInvalido, json, lerCorpo } from "@/lib/http";
import { anotarFalhaLogin, limparFalhaLogin, loginBloqueado } from "@/lib/limite";
import { obterPrisma } from "@/lib/prisma";
import { assinar, segredoConfigurado } from "@/lib/token";
import { NOME_COOKIE, opcoesCookie, DURACAO_SEGUNDOS } from "@/lib/cookie";
import { esquemaLogin } from "@/lib/validacao";

export const runtime = "nodejs";

const HASH_FALSO = "$2b$12$oZEoP1nfKtbBtBnXv5ecsu8ExALl90rzukKN7xyj23Ox/n9yuvCyS";

export async function POST(req: Request) {
  const origem = barrarOrigem(req);
  if (origem) return origem;

  try {
    const corpo = await lerCorpo(req);
    const validado = esquemaLogin.safeParse(corpo);
    if (!validado.success) {
      return json({ erro: validado.error.issues[0]?.message ?? "Confira e-mail e senha." }, 400);
    }

    const { email, senha } = validado.data;
    if (!segredoConfigurado()) {
      return json(
        { erro: "Falta o JWT_SECRET no arquivo .env. Use um segredo com pelo menos 32 caracteres." },
        503,
      );
    }
    if (loginBloqueado(email)) {
      return json({ erro: "Muitas tentativas. Espere 15 minutos e tente de novo." }, 429);
    }

    const usuario = await obterPrisma().usuario.findUnique({ where: { email } });
    const hash = usuario?.senhaHash ?? HASH_FALSO;
    let senhaConfere = false;
    try {
      senhaConfere = await bcrypt.compare(senha, hash);
    } catch {
      senhaConfere = false;
    }
    if (!usuario || !usuario.ativo || !senhaConfere) {
      anotarFalhaLogin(email);
      return json({ erro: "E-mail ou senha não conferem." }, 401);
    }

    limparFalhaLogin(email);
    const expiraEm = new Date(Date.now() + DURACAO_SEGUNDOS * 1000);
    const sessao = await obterPrisma().sessao.create({
      data: { usuarioId: usuario.id, expiraEm },
    });
    const token = await assinar({
      sub: usuario.id,
      sid: sessao.id,
      papel: usuario.papel,
      nome: usuario.nome,
    });

    const resposta = json({ nome: usuario.nome, papel: usuario.papel });
    resposta.cookies.set(NOME_COOKIE, token, opcoesCookie());
    return resposta;
  } catch (erro) {
    if (erro instanceof CorpoInvalido) return json({ erro: erro.message }, 400);
    return json(
      { erro: "Não consegui entrar. Confira o JWT_SECRET e as URLs da Neon no arquivo .env." },
      503,
    );
  }
}
