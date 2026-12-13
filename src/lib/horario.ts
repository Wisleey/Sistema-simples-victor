import type { PacienteFila } from "@/lib/tipos";

export function ordenarFila(lista: PacienteFila[]) {
  return [...lista].sort((a, b) => {
    if (a.posicao !== b.posicao) return a.posicao - b.posicao;
    return new Date(a.criadoEm).getTime() - new Date(b.criadoEm).getTime();
  });
}

export function inicioDoDiaSaoPaulo(agora = new Date()) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(agora);
  const ano = partes.find((parte) => parte.type === "year")?.value;
  const mes = partes.find((parte) => parte.type === "month")?.value;
  const dia = partes.find((parte) => parte.type === "day")?.value;
  return new Date(`${ano}-${mes}-${dia}T00:00:00-03:00`);
}

export function formatarHora(iso: string | null) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
