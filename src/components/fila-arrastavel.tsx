"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AvatarPaciente, Etiqueta } from "@/components/blocos";
import { formatarEspera } from "@/components/formato";
import { IconeArrastar } from "@/components/icones";
import { formatarHora } from "@/lib/horario";
import type { PacienteFila } from "@/lib/tipos";

const CURVA = "cubic-bezier(0.23, 1, 0.32, 1)";

type Arraste = {
  id: string;
  pointerId: number;
  inicioY: number;
  indice: number;
  alvo: number;
  linhas: HTMLTableRowElement[];
  meios: number[];
  altura: number;
  minimo: number;
  maximo: number;
};

type Props = {
  pacientes: PacienteFila[];
  agora: number;
  vazio: string;
  // novoIndice: lugar final do paciente na fila, começando em 0.
  aoMover: (paciente: PacienteFila, antesDe: string | null, novoIndice: number) => void;
};

// Passa do limite da lista com resistência, em vez de parar seco.
function amortecer(valor: number, minimo: number, maximo: number) {
  if (valor < minimo) return minimo - Math.sqrt(minimo - valor) * 3;
  if (valor > maximo) return maximo + Math.sqrt(valor - maximo) * 3;
  return valor;
}

export function FilaArrastavel({ pacientes, agora, vazio, aoMover }: Props) {
  const corpo = useRef<HTMLTableSectionElement>(null);
  const arraste = useRef<Arraste | null>(null);
  const [arrastandoId, setArrastandoId] = useState<string | null>(null);

  if (pacientes.length === 0) {
    return (
      <p className="mt-4 rounded-2xl border border-dashed border-linha px-5 py-10 text-center text-sm text-suave">
        {vazio}
      </p>
    );
  }

  function antesDeNoIndice(id: string, alvo: number) {
    return pacientes.filter((paciente) => paciente.id !== id)[alvo]?.id ?? null;
  }

  function confirmar(paciente: PacienteFila, alvo: number) {
    flushSync(() => aoMover(paciente, antesDeNoIndice(paciente.id, alvo), alvo));
  }

  function iniciar(evento: React.PointerEvent<HTMLButtonElement>, id: string) {
    // Um dedo por vez: um segundo toque durante o arraste é ignorado.
    if (arraste.current || evento.button !== 0) return;
    const linhas = [...(corpo.current?.querySelectorAll<HTMLTableRowElement>("tr[data-id]") ?? [])];
    const indice = linhas.findIndex((linha) => linha.dataset.id === id);
    if (indice < 0) return;
    evento.preventDefault();
    try {
      evento.currentTarget.setPointerCapture(evento.pointerId);
    } catch {
      return;
    }

    const caixas = linhas.map((linha) => linha.getBoundingClientRect());
    const propria = caixas[indice];
    const primeira = caixas[0];
    const ultima = caixas[caixas.length - 1];
    if (!propria || !primeira || !ultima) return;

    arraste.current = {
      id,
      pointerId: evento.pointerId,
      inicioY: evento.clientY,
      indice,
      alvo: indice,
      linhas,
      meios: caixas.map((caixa) => caixa.top + caixa.height / 2),
      altura: propria.height,
      minimo: primeira.top - propria.top,
      maximo: ultima.bottom - propria.bottom,
    };
    linhas.forEach((linha, i) => {
      linha.style.transition = i === indice ? "none" : `transform 200ms ${CURVA}`;
    });
    setArrastandoId(id);
  }

  function arrastar(evento: React.PointerEvent<HTMLButtonElement>) {
    const atual = arraste.current;
    if (!atual || evento.pointerId !== atual.pointerId) return;
    const deslocamento = amortecer(evento.clientY - atual.inicioY, atual.minimo, atual.maximo);
    const centro = (atual.meios[atual.indice] ?? 0) + deslocamento;

    let alvo = atual.indice;
    atual.meios.forEach((meio, i) => {
      if (i > atual.indice && centro > meio) alvo = Math.max(alvo, i);
      if (i < atual.indice && centro < meio) alvo = Math.min(alvo, i);
    });
    atual.alvo = alvo;

    atual.linhas.forEach((linha, i) => {
      if (i === atual.indice) {
        linha.style.transform = `translateY(${deslocamento}px)`;
        return;
      }
      let abre = 0;
      if (i > atual.indice && i <= alvo) abre = -atual.altura;
      if (i < atual.indice && i >= alvo) abre = atual.altura;
      linha.style.transform = abre ? `translateY(${abre}px)` : "";
    });
  }

  function soltar(evento: React.PointerEvent<HTMLButtonElement>) {
    const atual = arraste.current;
    if (!atual || evento.pointerId !== atual.pointerId) return;
    arraste.current = null;
    const movida = atual.linhas[atual.indice];
    const paciente = pacientes.find((item) => item.id === atual.id);

    if (evento.type === "pointerup" && atual.alvo !== atual.indice && movida && paciente) {
      // Onde a linha está na tela agora, para ela assentar no lugar novo sem pular.
      const topoVisivel = movida.getBoundingClientRect().top;
      flushSync(() => setArrastandoId(null));
      confirmar(paciente, atual.alvo);
      atual.linhas.forEach((linha) => {
        linha.style.transition = "none";
        linha.style.transform = "";
      });
      const diferenca = topoVisivel - movida.getBoundingClientRect().top;
      movida.style.transform = `translateY(${diferenca}px)`;
      void movida.offsetHeight;
      movida.style.transition = `transform 180ms ${CURVA}`;
      movida.style.transform = "";
    } else {
      // Soltou no mesmo lugar ou o arraste foi cancelado: tudo volta.
      atual.linhas.forEach((linha) => {
        linha.style.transition = `transform 200ms ${CURVA}`;
        linha.style.transform = "";
      });
      setArrastandoId(null);
    }
    window.setTimeout(() => atual.linhas.forEach((linha) => (linha.style.transition = "")), 220);
  }

  function teclado(evento: React.KeyboardEvent<HTMLButtonElement>, paciente: PacienteFila, indice: number) {
    const destinos: Record<string, number> = {
      ArrowUp: indice - 1,
      ArrowDown: indice + 1,
      Home: 0,
      End: pacientes.length - 1,
    };
    const alvo = destinos[evento.key];
    if (alvo === undefined) return;
    evento.preventDefault();
    if (alvo < 0 || alvo >= pacientes.length || alvo === indice) return;
    confirmar(paciente, alvo);
    corpo.current?.querySelector<HTMLButtonElement>(`button[data-alca="${paciente.id}"]`)?.focus();
  }

  const celula = "border-b border-linha py-3.5 transition-colors duration-150 group-hover:bg-marca-suave/60";

  return (
    <div className="mt-3">
      <table className={`w-full border-separate border-spacing-0 text-sm ${arrastandoId ? "select-none" : ""}`} aria-label="Fila de espera">
        <thead>
          <tr className="whitespace-nowrap text-left text-[11px] uppercase tracking-[0.12em] text-suave">
            <th scope="col" className="w-0 border-b border-linha pb-3 pl-1 pr-2 font-semibold">
              <span className="sr-only">Ordem</span>
            </th>
            <th scope="col" className="border-b border-linha pb-3 font-semibold">
              Nome
            </th>
            <th scope="col" className="hidden border-b border-linha pb-3 pr-4 font-semibold sm:table-cell">
              Tipo
            </th>
            <th scope="col" className="hidden border-b border-linha pb-3 pr-4 font-semibold md:table-cell">
              Entrou
            </th>
            <th scope="col" className="border-b border-linha pb-3 pr-3 text-right font-semibold sm:text-left">
              Espera
            </th>
          </tr>
        </thead>
        <tbody ref={corpo}>
          {pacientes.map((paciente, indice) => {
            const arrastando = arrastandoId === paciente.id;
            return (
              <tr key={paciente.id} data-id={paciente.id} data-arrastando={arrastando || undefined} className="linha group">
                <td className={`${celula} w-0 pl-1 pr-2`}>
                  <button
                    type="button"
                    data-alca={paciente.id}
                    onPointerDown={(evento) => iniciar(evento, paciente.id)}
                    onPointerMove={arrastar}
                    onPointerUp={soltar}
                    onPointerCancel={soltar}
                    onLostPointerCapture={soltar}
                    onKeyDown={(evento) => teclado(evento, paciente, indice)}
                    aria-label={`${paciente.nome}, ${indice + 1}º da fila. Arraste ou use as setas para mudar a ordem.`}
                    aria-describedby="ajuda-arrastar"
                    className={`flex touch-none items-center gap-1 rounded-lg px-1.5 py-2 text-suave transition-colors duration-150 hover:bg-white hover:text-marca ${
                      arrastando ? "cursor-grabbing text-marca" : "cursor-grab"
                    }`}
                  >
                    <IconeArrastar className="size-4" />
                    <span className="w-5 text-left text-xs font-bold tabular-nums">{indice + 1}º</span>
                  </button>
                </td>
                <td className={`${celula} w-full max-w-0 pr-4`}>
                  <span className="flex min-w-0 items-center gap-3">
                    <AvatarPaciente paciente={paciente} />
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-semibold text-tinta" translate="no">
                        {paciente.nome}
                      </span>
                      <span className="mt-1 flex items-center gap-2 sm:hidden">
                        <Etiqueta prioridade={paciente.prioridade} />
                      </span>
                    </span>
                  </span>
                </td>
                <td className={`${celula} hidden whitespace-nowrap pr-4 sm:table-cell`}>
                  <Etiqueta prioridade={paciente.prioridade} />
                </td>
                <td className={`${celula} hidden whitespace-nowrap pr-4 tabular-nums text-suave md:table-cell`}>
                  {formatarHora(paciente.criadoEm)}
                </td>
                <td className={`${celula} whitespace-nowrap pr-3 text-right tabular-nums text-suave sm:text-left`}>
                  {formatarEspera(paciente.criadoEm, agora)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p id="ajuda-arrastar" className="mt-3 text-xs text-suave">
        Arraste pelo número para mudar a ordem. No teclado: setas sobem e descem, Home leva para o 1º lugar.
      </p>
    </div>
  );
}
