import { barrarOrigem, json } from "@/lib/http";
import { camposPaciente, serializar } from "@/lib/fila";
import { publicar } from "@/lib/eventos";
import { obterPrisma } from "@/lib/prisma";
import { exigirApi } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request, contexto: { params: Promise<{ id: string }> }) {
  const origem = barrarOrigem(req);
  if (origem) return origem;
  const acesso = await exigirApi("MEDICO");
  if (acesso.resposta) return acesso.resposta;

  const { id } = await contexto.params;
  if (!/^c[a-z0-9]{20,32}$/.test(id)) {
    return json({ erro: "Paciente não encontrado." }, 404);
  }

  try {
    const prisma = obterPrisma();
    const atualizado = await prisma.paciente.updateMany({
      where: { id, status: "AGUARDANDO" },
      data: {
        status: "CHAMADO",
        chamadoEm: new Date(),
        chamadoPorId: acesso.usuario.id,
      },
    });
    if (atualizado.count === 0) {
      return json({ erro: "Este nome já foi chamado ou saiu da fila." }, 409);
    }

    const registro = await prisma.paciente.findUnique({
      where: { id },
      select: camposPaciente,
    });
    if (!registro) return json({ erro: "Paciente não encontrado." }, 404);

    const paciente = serializar(registro);
    publicar({ tipo: "paciente:chamado", paciente });
    return json({ paciente });
  } catch {
    return json(
      { erro: "Não consegui chamar este nome. Confira a conexão com o banco." },
      503,
    );
  }
}
