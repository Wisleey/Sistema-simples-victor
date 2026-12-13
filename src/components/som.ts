import type { Prioridade } from "@/lib/tipos";

let contexto: AudioContext | null = null;

export function somLigado() {
  return contexto?.state === "running";
}

export async function ativarSom() {
  if (!contexto) contexto = new AudioContext();
  if (contexto.state !== "running") await contexto.resume();
  const ligado = contexto.state === "running";
  if (ligado) sessionStorage.setItem("som-chamada", "1");
  return ligado;
}

export function tocarChamada(prioridade: Prioridade) {
  if (!contexto || contexto.state !== "running") return false;
  const agora = contexto.currentTime;
  const notas = prioridade === "PRIORITARIO" ? [784, 988, 1318] : [523, 659];
  const volume = prioridade === "PRIORITARIO" ? 0.22 : 0.16;
  const passo = prioridade === "PRIORITARIO" ? 0.16 : 0.2;
  notas.forEach((frequencia, indice) => {
    const oscilador = contexto!.createOscillator();
    const ganho = contexto!.createGain();
    const inicio = agora + indice * passo;
    oscilador.type = "sine";
    oscilador.frequency.setValueAtTime(frequencia, inicio);
    ganho.gain.setValueAtTime(0.0001, inicio);
    ganho.gain.exponentialRampToValueAtTime(volume, inicio + 0.02);
    ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.28);
    oscilador.connect(ganho);
    ganho.connect(contexto!.destination);
    oscilador.start(inicio);
    oscilador.stop(inicio + 0.3);
  });
  return true;
}
