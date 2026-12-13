"use client";

import { useRef, useState } from "react";
import {
  CartaoRapido,
  Etiqueta,
  PilhaAvatares,
  Rotulo,
  StatusAoVivo,
  TabelaPacientes,
  TituloPagina,
} from "@/components/blocos";
import { Casca } from "@/components/casca";
import { contar, filtrar, formatarEspera, plural, useAgora } from "@/components/formato";
import {
  IconeChamado,
  IconeEstetoscopio,
  IconeLista,
  IconePainel,
  IconeRelogio,
  IconeSeta,
} from "@/components/icones";
import { pedir, useFila } from "@/components/use-fila";
import { formatarHora } from "@/lib/horario";
import { rotuloPrioridade, type PacienteFila } from "@/lib/tipos";

export function FilaMedico({ nome }: { nome: string }) {
  const [chamandoId, setChamandoId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const travado = useRef(false);
  const fila = useFila();
  const lista = useRef<HTMLDivElement>(null);
  const agora = useAgora();
  const numeros = contar(fila.estado);
  const proximo = fila.estado.aguardando[0];
  const ultimo = fila.estado.chamados[0];

  async function chamar(paciente: PacienteFila) {
    if (travado.current) return;
    travado.current = true;
    setChamandoId(paciente.id);
    setErro(null);
    fila.ocultar(paciente.id);
    const resultado = await pedir(`/api/pacientes/${encodeURIComponent(paciente.id)}/chamar`, {
      method: "POST",
      body: "{}",
    });
    travado.current = false;
    setChamandoId(null);
    if (!resultado.ok && resultado.status !== 409) {
      fila.revelar(paciente.id);
      await fila.recarregar();
      setErro(resultado.erro);
      return;
    }
    lista.current?.focus({ preventScroll: true });
  }

  return (
    <Casca
      setor="Consultório"
      nome={nome}
      busca={busca}
      aoBuscar={setBusca}
      menu={[
        { id: "inicio", rotulo: "Painel", icone: <IconePainel className="size-[18px]" /> },
        { id: "fila", rotulo: "Fila de espera", icone: <IconeLista className="size-[18px]" /> },
        { id: "chamados", rotulo: "Chamados hoje", icone: <IconeChamado className="size-[18px]" /> },
      ]}
      acao={{
        rotulo: proximo ? "Chamar próximo" : "Fila vazia",
        icone: <IconeSeta className="size-[18px]" />,
        aoClicar: () => {
          if (proximo) void chamar(proximo);
        },
        desativada: !proximo || chamandoId !== null,
      }}
      medidores={[
        {
          rotulo: "Na fila",
          icone: <IconeRelogio className="size-[18px]" />,
          valor: numeros.naFila,
          total: numeros.total,
          texto: `${numeros.naFila} de ${plural(numeros.total, "paciente", "pacientes")} hoje`,
        },
        {
          rotulo: "Atendidos",
          icone: <IconeChamado className="size-[18px]" />,
          valor: numeros.chamados,
          total: numeros.total,
          texto: `${numeros.chamados} de ${plural(numeros.total, "paciente", "pacientes")} hoje`,
        },
      ]}
    >
      <div id="inicio" className="scroll-mt-6">
        <TituloPagina titulo="Consultório" icone={<IconeEstetoscopio className="size-5" />}>
          <StatusAoVivo conectado={fila.conectado} pronto={fila.pronto} />
        </TituloPagina>
        <p className="mt-3 text-sm text-suave">Toque no nome para chamar. A recepção define a ordem da fila.</p>
        {erro ? (
          <p className="mt-3 text-sm font-semibold text-prioridade" role="alert">
            {erro}
          </p>
        ) : null}
      </div>

      <section aria-labelledby="titulo-rapido" className="mt-8">
        <Rotulo id="titulo-rapido">Acesso rápido</Rotulo>
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 xl:grid-cols-4">
          <CartaoRapido
            destaque
            rotulo="Próximo paciente"
            className="col-span-2 xl:col-span-1"
            aoClicar={proximo ? () => void chamar(proximo) : undefined}
            desativado={chamandoId !== null}
            rotuloAcao={proximo ? `Chamar ${proximo.nome}, ${rotuloPrioridade(proximo.prioridade)}` : undefined}
            rodape={proximo ? `Esperando há ${formatarEspera(proximo.criadoEm, agora)}` : undefined}
          >
            {!fila.pronto ? (
              <span className="text-sm text-white/80">Carregando…</span>
            ) : proximo ? (
              <span className="flex items-end justify-between gap-3">
                <span className="min-w-0">
                  <span className="line-clamp-2 text-2xl font-bold leading-tight [overflow-wrap:anywhere]" translate="no">
                    {proximo.nome}
                  </span>
                  <span className="mt-2 block text-sm text-white/85">{rotuloPrioridade(proximo.prioridade)}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-marca">
                  {chamandoId === proximo.id ? "Chamando…" : "Chamar"}
                  <IconeSeta className="size-4" />
                </span>
              </span>
            ) : (
              <span className="text-sm leading-relaxed text-white/85">Ninguém esperando agora.</span>
            )}
          </CartaoRapido>
          <CartaoRapido rotulo="Na fila" rodape={plural(numeros.prioritarios, "prioritário", "prioritários")}>
            <span className="text-3xl font-bold tabular-nums">{numeros.naFila}</span>
            <span className="mt-3">
              <PilhaAvatares pacientes={fila.estado.aguardando} />
            </span>
          </CartaoRapido>
          <CartaoRapido rotulo="Último chamado" rodape={ultimo ? `às ${formatarHora(ultimo.chamadoEm)}` : undefined}>
            {ultimo ? (
              <>
                <span className="line-clamp-2 text-lg font-bold leading-snug [overflow-wrap:anywhere]" translate="no">
                  {ultimo.nome}
                </span>
                <span className="mt-2">
                  <Etiqueta prioridade={ultimo.prioridade} />
                </span>
              </>
            ) : (
              <span className="text-sm text-suave">Nenhum chamado ainda.</span>
            )}
          </CartaoRapido>
          <CartaoRapido rotulo="Atendidos hoje" rodape="Zera à meia-noite" className="col-span-2 xl:col-span-1">
            <span className="text-3xl font-bold tabular-nums">{numeros.chamados}</span>
          </CartaoRapido>
        </div>
      </section>

      <section id="fila" aria-labelledby="titulo-fila" className="mt-10 scroll-mt-6">
        <Rotulo id="titulo-fila" lado={busca ? `Buscando “${busca}”` : "Toque na linha para chamar"}>
          Fila de espera
        </Rotulo>
        {!fila.pronto ? (
          <p className="mt-4 text-sm text-suave" role="status">
            Carregando a fila…
          </p>
        ) : (
          <TabelaPacientes
            rotulo="Fila de espera"
            refTabela={lista}
            pacientes={filtrar(fila.estado.aguardando, busca)}
            modo="fila"
            agora={agora}
            aoChamar={(paciente) => void chamar(paciente)}
            chamandoId={chamandoId}
            vazio={busca ? "Nenhum nome na fila com essa busca." : "Nenhum paciente na fila."}
          />
        )}
      </section>

      <section id="chamados" aria-labelledby="titulo-chamados" className="mt-10 scroll-mt-6">
        <Rotulo id="titulo-chamados">Chamados hoje</Rotulo>
        {fila.pronto ? (
          <TabelaPacientes
            rotulo="Chamados hoje"
            pacientes={filtrar(fila.estado.chamados, busca)}
            modo="chamados"
            agora={agora}
            vazio={busca ? "Nenhum chamado com essa busca." : "Nenhum chamado ainda hoje."}
          />
        ) : null}
      </section>
    </Casca>
  );
}
