import type { Prioridade } from "@/lib/tipos";

let contexto: AudioContext | null = null;
let buffer: AudioBuffer | null = null;
let carregando: Promise<AudioBuffer | null> | null = null;

function carregarSom() {
  if (buffer) return Promise.resolve(buffer);
  if (!carregando && contexto) {
    const ctx = contexto;
    carregando = fetch("/sons/chamada.mp3")
      .then((resposta) => resposta.arrayBuffer())
      .then((dados) => ctx.decodeAudioData(dados))
      .then((decodificado) => (buffer = decodificado))
      .catch(() => {
        carregando = null;
        return null;
      });
  }
  return carregando ?? Promise.resolve(null);
}

export function somLigado() {
  return contexto?.state === "running";
}

export async function ativarSom() {
  if (!contexto) contexto = new AudioContext();
  if (contexto.state !== "running") await contexto.resume();
  const ligado = contexto.state === "running";
  if (ligado) {
    sessionStorage.setItem("som-chamada", "1");
    void carregarSom();
  }
  return ligado;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function tocarChamada(_prioridade: Prioridade) {
  if (!contexto || contexto.state !== "running") return false;
  const ctx = contexto;
  void carregarSom().then((som) => {
    if (!som) return;
    const fonte = ctx.createBufferSource();
    const ganho = ctx.createGain();
    fonte.buffer = som;
    ganho.gain.value = 1; // volume máximo
    fonte.connect(ganho);
    ganho.connect(ctx.destination);
    fonte.start();
  });
  return true;
}
