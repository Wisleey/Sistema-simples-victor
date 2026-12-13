"use client";

import type { ReactNode, Ref } from "react";
import { formatarEspera, iniciais } from "@/components/formato";
import { formatarHora } from "@/lib/horario";
import { rotuloPrioridade, type PacienteFila, type Prioridade } from "@/lib/tipos";

export function TituloPagina({ titulo, icone, children }: { titulo: string; icone: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <h1 className="text-[28px] font-bold leading-none tracking-tight text-marca sm:text-[32px]">{titulo}</h1>
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-marca text-white">
          {icone}
        </span>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

export function Rotulo({ id, children, lado }: { id: string; children: ReactNode; lado?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 id={id} className="text-[13px] font-bold uppercase tracking-[0.14em] text-tinta">
        {children}
      </h2>
      {lado ? <p className="text-xs text-suave">{lado}</p> : null}
    </div>
  );
}

export function StatusAoVivo({ conectado, pronto }: { conectado: boolean; pronto: boolean }) {
  if (!pronto) return null;
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
        conectado ? "bg-[#e6f5ee] text-vivo" : "bg-prioridade-suave text-prioridade"
      }`}
    >
      <span aria-hidden="true" className={`size-2 rounded-full ${conectado ? "bg-vivo" : "bg-prioridade"}`} />
      {conectado ? "Ao vivo" : "Reconectando…"}
    </span>
  );
}

export function Etiqueta({ prioridade }: { prioridade: Prioridade }) {
  const prioritario = prioridade === "PRIORITARIO";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
        prioritario ? "bg-prioridade-suave text-prioridade" : "bg-marca-suave text-marca"
      }`}
    >
      {rotuloPrioridade(prioridade)}
    </span>
  );
}

export function AvatarPaciente({ paciente, className = "size-9 text-xs" }: { paciente: PacienteFila; className?: string }) {
  const prioritario = paciente.prioridade === "PRIORITARIO";
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-bold ${
        prioritario ? "bg-prioridade-suave text-prioridade" : "bg-marca-suave text-marca"
      } ${className}`}
    >
      {iniciais(paciente.nome)}
    </span>
  );
}

export function PilhaAvatares({ pacientes, claro = false }: { pacientes: PacienteFila[]; claro?: boolean }) {
  const mostrados = pacientes.slice(0, 4);
  const resto = pacientes.length - mostrados.length;
  if (mostrados.length === 0) return null;
  return (
    <span aria-hidden="true" className="flex items-center">
      {mostrados.map((paciente) => (
        <AvatarPaciente
          key={paciente.id}
          paciente={paciente}
          className={`-ml-2 size-8 text-[11px] ring-2 first:ml-0 ${claro ? "ring-marca" : "ring-painel"}`}
        />
      ))}
      {resto > 0 ? (
        <span
          className={`-ml-2 grid size-8 place-items-center rounded-full bg-white text-[11px] font-bold text-tinta ring-2 ${
            claro ? "ring-marca" : "ring-painel"
          }`}
        >
          +{resto}
        </span>
      ) : null}
    </span>
  );
}

type PropsCartao = {
  destaque?: boolean;
  rotulo: string;
  children: ReactNode;
  rodape?: ReactNode;
  aoClicar?: () => void;
  desativado?: boolean;
  rotuloAcao?: string;
  className?: string;
};

export function CartaoRapido({
  destaque = false,
  rotulo,
  children,
  rodape,
  aoClicar,
  desativado,
  rotuloAcao,
  className = "",
}: PropsCartao) {
  const fundo = destaque ? "bg-marca text-white" : "bg-painel text-tinta";
  const classe = `relative mt-3 flex min-h-40 w-full flex-col rounded-2xl rounded-tl-none p-5 text-left ${fundo} ${
    destaque ? "shadow-[0_18px_30px_-18px_rgba(31,91,208,0.9)]" : ""
  } ${aoClicar ? "pressionavel levanta cursor-pointer disabled:cursor-default disabled:opacity-70" : ""} ${className}`;

  const miolo = (
    <>
      <span aria-hidden="true" className={`absolute -top-3 left-0 h-3 w-24 rounded-t-xl ${destaque ? "bg-marca" : "bg-painel"}`} />
      <span className={`text-[11px] font-bold uppercase tracking-[0.14em] ${destaque ? "text-white/80" : "text-suave"}`}>
        {rotulo}
      </span>
      <span className="mt-3 flex flex-1 flex-col">{children}</span>
      {rodape ? (
        <span className={`mt-4 block text-xs ${destaque ? "text-white/80" : "text-suave"}`}>{rodape}</span>
      ) : null}
    </>
  );

  if (aoClicar) {
    return (
      <button type="button" onClick={aoClicar} disabled={desativado} aria-label={rotuloAcao} className={classe}>
        {miolo}
      </button>
    );
  }
  return <div className={classe}>{miolo}</div>;
}

type PropsTabela = {
  pacientes: PacienteFila[];
  modo: "fila" | "chamados";
  agora: number;
  vazio: string;
  aoChamar?: (paciente: PacienteFila) => void;
  chamandoId?: string | null;
  refTabela?: Ref<HTMLDivElement>;
  rotulo: string;
};

export function TabelaPacientes({ pacientes, modo, agora, vazio, aoChamar, chamandoId, refTabela, rotulo }: PropsTabela) {
  if (pacientes.length === 0) {
    return (
      <p className="mt-4 rounded-2xl border border-dashed border-linha px-5 py-10 text-center text-sm text-suave">
        {vazio}
      </p>
    );
  }

  const celula = "border-b border-linha py-3.5 transition-colors duration-150 group-hover:bg-marca-suave/60";

  return (
    <div ref={refTabela} tabIndex={-1} className="mt-3 outline-none">
      <table className="w-full border-separate border-spacing-0 text-sm" aria-label={rotulo}>
        <thead>
          <tr className="whitespace-nowrap text-left text-[11px] uppercase tracking-[0.12em] text-suave">
            <th scope="col" className="border-b border-linha pb-3 pl-3 font-semibold">
              Nome
            </th>
            <th scope="col" className="hidden border-b border-linha pb-3 pr-4 font-semibold sm:table-cell">
              Tipo
            </th>
            <th scope="col" className="hidden border-b border-linha pb-3 pr-4 font-semibold md:table-cell">
              Entrou
            </th>
            <th scope="col" className="border-b border-linha pb-3 pr-3 text-right font-semibold sm:text-left">
              {modo === "fila" ? "Espera" : "Chamado às"}
            </th>
            {aoChamar ? (
              <th scope="col" className="border-b border-linha pb-3 pr-3">
                <span className="sr-only">Ação</span>
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {pacientes.map((paciente) => {
            const ocupado = chamandoId === paciente.id;
            return (
              <tr
                key={paciente.id}
                onClick={aoChamar && !ocupado ? () => aoChamar(paciente) : undefined}
                className={`linha group ${aoChamar ? "cursor-pointer" : ""}`}
              >
                <td className={`${celula} w-full max-w-0 pl-3 pr-4`}>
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
                  {modo === "fila" ? formatarEspera(paciente.criadoEm, agora) : formatarHora(paciente.chamadoEm)}
                </td>
                {aoChamar ? (
                  <td className={`${celula} pr-3 text-right`}>
                    <button
                      type="button"
                      onClick={(evento) => {
                        evento.stopPropagation();
                        aoChamar(paciente);
                      }}
                      disabled={ocupado}
                      aria-label={`Chamar ${paciente.nome}, ${rotuloPrioridade(paciente.prioridade)}`}
                      className="pressionavel rounded-full bg-marca px-4 py-2 text-xs font-semibold text-white hover:bg-marca-forte disabled:opacity-60"
                    >
                      {ocupado ? "Chamando…" : "Chamar"}
                    </button>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
