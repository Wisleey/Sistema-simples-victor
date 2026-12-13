// A ordem da fila é guardada como um número por paciente. Para pôr alguém entre
// dois nomes, usa o meio dos dois números; assim só a pessoa movida muda.

export const FOLGA_MINIMA = 1e-6;

export function posicaoEntre(anterior?: number, seguinte?: number) {
  if (anterior === undefined && seguinte === undefined) return 1;
  if (anterior === undefined) return (seguinte as number) - 1;
  if (seguinte === undefined) return anterior + 1;
  return (anterior + seguinte) / 2;
}

export function folgaPequena(anterior?: number, seguinte?: number) {
  return anterior !== undefined && seguinte !== undefined && seguinte - anterior < FOLGA_MINIMA;
}
