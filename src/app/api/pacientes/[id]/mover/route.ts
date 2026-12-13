import { z } from "zod";
import { publicar } from "@/lib/eventos";
import { barrarOrigem, CorpoInvalido, json, lerCorpo } from "@/lib/http";
import { folgaPequena, posicaoEntre } from "@/lib/posicao";
import { obterPrisma } from "@/lib/prisma";
import { exigirApi } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID = /^c[a-z0-9]{20,32}$/;

const esquemaMover = z.object({
  // O paciente movido fica logo antes deste. null: vai para o fim da fila.
  antesDe: z.string().regex(ID, "Paciente não encontrado.").nullable(),
});

export async function POST(req: Request, contexto: { params: Promise<{ id: string }> }) {
  const origem = barrarOrigem(req);
  if (origem) return origem;
  const acesso = await exigirApi("RECEPCAO");
  if (acesso.resposta) return acesso.resposta;

  const { id } = await contexto.params;
  if (!ID.test(id)) return json({ erro: "Paciente não encontrado." }, 404);

  try {
    const validado = esquemaMover.safeParse(await lerCorpo(req));
    if (!validado.success) {
      return json({ erro: validado.error.issues[0]?.message ?? "Pedido inválido." }, 400);
    }
    const { antesDe } = validado.data;
    if (antesDe === id) return json({ erro: "Escolha outro lugar na fila." }, 400);

    const resultado = await obterPrisma().$transaction(async (tx) => {
      const fila = await tx.paciente.findMany({
        where: { status: "AGUARDANDO" },
        orderBy: [{ posicao: "asc" }, { criadoEm: "asc" }],
        select: { id: true, posicao: true },
      });
      if (!fila.some((item) => item.id === id)) return "saiu" as const;

      const resto = fila.filter((item) => item.id !== id);
      const indice = antesDe === null ? resto.length : resto.findIndex((item) => item.id === antesDe);
      if (indice < 0) return "alvo" as const;

      const anterior = resto[indice - 1]?.posicao;
      const seguinte = resto[indice]?.posicao;

      if (folgaPequena(anterior, seguinte)) {
        // Os números ficaram colados de tanto mover: renumera a fila inteira.
        const ordem = [...resto.map((item) => item.id)];
        ordem.splice(indice, 0, id);
        for (const [posicao, pacienteId] of ordem.entries()) {
          await tx.paciente.update({ where: { id: pacienteId }, data: { posicao: posicao + 1 } });
        }
      } else {
        await tx.paciente.update({ where: { id }, data: { posicao: posicaoEntre(anterior, seguinte) } });
      }
      return "ok" as const;
    });

    if (resultado === "saiu") return json({ erro: "Este nome já foi chamado ou saiu da fila." }, 409);
    if (resultado === "alvo") return json({ erro: "A fila mudou. Tente de novo." }, 409);

    publicar({ tipo: "fila:reordenada" });
    return json({ ok: true });
  } catch (erro) {
    if (erro instanceof CorpoInvalido) return json({ erro: erro.message }, 400);
    return json({ erro: "Não consegui mudar a ordem. Confira a conexão com o banco." }, 503);
  }
}
