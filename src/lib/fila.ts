import "server-only";
import type { PacienteFila } from "@/lib/tipos";
import { inicioDoDiaSaoPaulo } from "@/lib/horario";
import { obterPrisma } from "@/lib/prisma";

type Registro = {
  id: string;
  nome: string;
  prioridade: "NORMAL" | "PRIORITARIO";
  posicao: number;
  criadoEm: Date;
  chamadoEm: Date | null;
};

export const camposPaciente = {
  id: true,
  nome: true,
  prioridade: true,
  posicao: true,
  criadoEm: true,
  chamadoEm: true,
} as const;

export function serializar(paciente: Registro): PacienteFila {
  return {
    id: paciente.id,
    nome: paciente.nome,
    prioridade: paciente.prioridade,
    posicao: paciente.posicao,
    criadoEm: paciente.criadoEm.toISOString(),
    chamadoEm: paciente.chamadoEm?.toISOString() ?? null,
  };
}

export async function listarFila() {
  const prisma = obterPrisma();
  const [aguardando, chamados] = await Promise.all([
    prisma.paciente.findMany({
      where: { status: "AGUARDANDO" },
      orderBy: [{ posicao: "asc" }, { criadoEm: "asc" }],
      take: 300,
      select: camposPaciente,
    }),
    prisma.paciente.findMany({
      where: { status: "CHAMADO", chamadoEm: { gte: inicioDoDiaSaoPaulo() } },
      orderBy: { chamadoEm: "desc" },
      take: 100,
      select: camposPaciente,
    }),
  ]);

  return {
    aguardando: aguardando.map(serializar),
    chamados: chamados.map(serializar),
  };
}
