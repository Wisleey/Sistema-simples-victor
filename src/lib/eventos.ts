import type { EstadoFila, PacienteFila } from "@/lib/tipos";

export type EventoFila =
  | { tipo: "paciente:criado" | "paciente:chamado"; paciente: PacienteFila }
  | { tipo: "fila:reordenada" };

type Ouvinte = (evento: EventoFila) => void;

const globalEventos = globalThis as unknown as { ouvintesFila?: Set<Ouvinte> };

function ouvintes() {
  if (!globalEventos.ouvintesFila) globalEventos.ouvintesFila = new Set();
  return globalEventos.ouvintesFila;
}

export function publicar(evento: EventoFila) {
  for (const ouvinte of ouvintes()) {
    try {
      ouvinte(evento);
    } catch {
      ouvintes().delete(ouvinte);
    }
  }
}

export function assinar(ouvinte: Ouvinte) {
  const todos = ouvintes();
  todos.add(ouvinte);
  return () => todos.delete(ouvinte);
}

export function lerPaciente(bruto: string): PacienteFila | null {
  try {
    const dados = JSON.parse(bruto) as Partial<PacienteFila>;
    if (!dados || typeof dados.id !== "string" || typeof dados.nome !== "string") return null;
    if (dados.prioridade !== "NORMAL" && dados.prioridade !== "PRIORITARIO") return null;
    if (typeof dados.criadoEm !== "string") return null;
    if (typeof dados.posicao !== "number" || !Number.isFinite(dados.posicao)) return null;
    if (dados.chamadoEm !== null && typeof dados.chamadoEm !== "string") return null;
    return {
      id: dados.id,
      nome: dados.nome,
      prioridade: dados.prioridade,
      posicao: dados.posicao,
      criadoEm: dados.criadoEm,
      chamadoEm: dados.chamadoEm ?? null,
    };
  } catch {
    return null;
  }
}

export function estadoVazio(): EstadoFila {
  return { aguardando: [], chamados: [] };
}
