export type Papel = "RECEPCAO" | "MEDICO";

export type Prioridade = "NORMAL" | "PRIORITARIO";

export type PacienteFila = {
  id: string;
  nome: string;
  prioridade: Prioridade;
  posicao: number;
  criadoEm: string;
  chamadoEm: string | null;
};

export type EstadoFila = {
  aguardando: PacienteFila[];
  chamados: PacienteFila[];
};

export function rotuloPrioridade(prioridade: Prioridade) {
  return prioridade === "PRIORITARIO" ? "Prioritário" : "Normal";
}
