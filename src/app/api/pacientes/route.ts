import { barrarOrigem, CorpoInvalido, json, lerCorpo } from "@/lib/http";
import { camposPaciente, listarFila, serializar } from "@/lib/fila";
import { posicaoEntre } from "@/lib/posicao";
import type { Prioridade } from "@/lib/tipos";
import { publicar } from "@/lib/eventos";
import { obterPrisma } from "@/lib/prisma";
import { exigirApi } from "@/lib/sessao";
import { esquemaPaciente } from "@/lib/validacao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Normal entra no fim da fila. Prioritário entra logo antes do primeiro normal que
// ainda espera, mesmo que a recepção tenha mudado a ordem antes.
async function posicaoDeEntrada(prioridade: Prioridade) {
  const prisma = obterPrisma();
  if (prioridade === "PRIORITARIO") {
    const primeiroNormal = await prisma.paciente.findFirst({
      where: { status: "AGUARDANDO", prioridade: "NORMAL" },
      orderBy: [{ posicao: "asc" }, { criadoEm: "asc" }],
      select: { posicao: true },
    });
    if (primeiroNormal) {
      const anterior = await prisma.paciente.findFirst({
        where: { status: "AGUARDANDO", posicao: { lt: primeiroNormal.posicao } },
        orderBy: { posicao: "desc" },
        select: { posicao: true },
      });
      return posicaoEntre(anterior?.posicao, primeiroNormal.posicao);
    }
  }
  const ultimo = await prisma.paciente.findFirst({
    where: { status: "AGUARDANDO" },
    orderBy: { posicao: "desc" },
    select: { posicao: true },
  });
  return posicaoEntre(ultimo?.posicao, undefined);
}

export async function GET() {
  const acesso = await exigirApi();
  if (acesso.resposta) return acesso.resposta;
  try {
    return json(await listarFila());
  } catch {
    return json(
      { erro: "Não consegui conectar ao banco. Confira as URLs da Neon no arquivo .env." },
      503,
    );
  }
}

export async function POST(req: Request) {
  const origem = barrarOrigem(req);
  if (origem) return origem;
  const acesso = await exigirApi("RECEPCAO");
  if (acesso.resposta) return acesso.resposta;

  try {
    const validado = esquemaPaciente.safeParse(await lerCorpo(req));
    if (!validado.success) {
      return json({ erro: validado.error.issues[0]?.message ?? "Confira o nome." }, 400);
    }

    const prisma = obterPrisma();
    const criado = await prisma.paciente.create({
      data: {
        nome: validado.data.nome,
        prioridade: validado.data.prioridade,
        posicao: await posicaoDeEntrada(validado.data.prioridade),
        lancadoPorId: acesso.usuario.id,
      },
      select: camposPaciente,
    });
    const paciente = serializar(criado);
    publicar({ tipo: "paciente:criado", paciente });
    return json({ paciente }, 201);
  } catch (erro) {
    if (erro instanceof CorpoInvalido) return json({ erro: erro.message }, 400);
    return json(
      { erro: "Não consegui colocar o nome na fila. Confira a conexão com o banco." },
      503,
    );
  }
}
