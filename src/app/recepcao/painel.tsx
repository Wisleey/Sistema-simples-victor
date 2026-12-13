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
import { FilaArrastavel } from "@/components/fila-arrastavel";
import { contar, filtrar, plural, useAgora } from "@/components/formato";
import {
  IconeChamado,
  IconeLista,
  IconeMais,
  IconePainel,
  IconeRelogio,
  IconeSom,
  IconeSomMudo,
  IconeUsuarioMais,
} from "@/components/icones";
import { ativarSom, somLigado, tocarChamada } from "@/components/som";
import { pedir, useFila } from "@/components/use-fila";
import { formatarHora } from "@/lib/horario";
import { rotuloPrioridade, type PacienteFila, type Prioridade } from "@/lib/tipos";
import { esquemaPaciente } from "@/lib/validacao";

export function PainelRecepcao({ nome }: { nome: string }) {
  const [anuncio, setAnuncio] = useState("");
  const [ultimoSom, setUltimoSom] = useState<string | null>(null);
  const [som, setSom] = useState(false);
  const [nomePaciente, setNomePaciente] = useState("");
  const [prioridade, setPrioridade] = useState<Prioridade>("NORMAL");
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [busca, setBusca] = useState("");
  const [erroOrdem, setErroOrdem] = useState<string | null>(null);
  const campoNome = useRef<HTMLInputElement>(null);
  const agora = useAgora();
  const fila = useFila((paciente) => {
    setAnuncio(`Chamado: ${paciente.nome}, ${rotuloPrioridade(paciente.prioridade)}.`);
    setUltimoSom(paciente.id);
    if (!tocarChamada(paciente.prioridade)) setSom(false);
  });

  const numeros = contar(fila.estado);
  const ultimo = fila.estado.chamados[0];
  const somAtivo = som || somLigado();

  async function ligarSom() {
    setSom(await ativarSom());
  }

  function novoPaciente() {
    campoNome.current?.scrollIntoView({ block: "center" });
    campoNome.current?.focus({ preventScroll: true });
  }

  function mudarOrdem(paciente: PacienteFila, antesDe: string | null, novoIndice: number) {
    setErroOrdem(null);
    fila.mover(paciente.id, antesDe);
    setAnuncio(`${paciente.nome} agora é o ${novoIndice + 1}º da fila.`);
    void pedir(`/api/pacientes/${encodeURIComponent(paciente.id)}/mover`, {
      method: "POST",
      body: JSON.stringify({ antesDe }),
    }).then(async (resultado) => {
      if (resultado.ok) return;
      setErroOrdem(resultado.erro);
      await fila.recarregar();
    });
  }

  async function colocar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const validado = esquemaPaciente.safeParse({ nome: nomePaciente, prioridade });
    if (!validado.success) {
      setErroForm(validado.error.issues[0]?.message ?? "Confira o nome.");
      return;
    }
    setEnviando(true);
    setErroForm(null);
    const resultado = await pedir<{ paciente: PacienteFila }>("/api/pacientes", {
      method: "POST",
      body: JSON.stringify(validado.data),
    });
    setEnviando(false);
    if (!resultado.ok) {
      setErroForm(resultado.erro);
      return;
    }
    fila.inserir(resultado.dados.paciente);
    setNomePaciente("");
    setPrioridade("NORMAL");
    campoNome.current?.focus();
  }

  return (
    <Casca
      setor="Recepção"
      nome={nome}
      busca={busca}
      aoBuscar={setBusca}
      menu={[
        { id: "inicio", rotulo: "Painel", icone: <IconePainel className="size-[18px]" /> },
        { id: "fila", rotulo: "Fila de espera", icone: <IconeLista className="size-[18px]" /> },
        { id: "chamados", rotulo: "Chamados hoje", icone: <IconeChamado className="size-[18px]" /> },
      ]}
      acao={{ rotulo: "Novo paciente", icone: <IconeUsuarioMais className="size-[18px]" />, aoClicar: novoPaciente }}
      medidores={[
        {
          rotulo: "Na fila",
          icone: <IconeRelogio className="size-[18px]" />,
          valor: numeros.naFila,
          total: numeros.total,
          texto: `${numeros.naFila} de ${plural(numeros.total, "paciente", "pacientes")} hoje`,
        },
        {
          rotulo: "Chamados",
          icone: <IconeChamado className="size-[18px]" />,
          valor: numeros.chamados,
          total: numeros.total,
          texto: `${numeros.chamados} de ${plural(numeros.total, "paciente", "pacientes")} hoje`,
        },
      ]}
      topo={
        <button
          type="button"
          onClick={ligarSom}
          aria-pressed={somAtivo}
          className={`pressionavel inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold sm:px-4 ${
            somAtivo ? "bg-[#e6f5ee] text-vivo" : "bg-marca text-white hover:bg-marca-forte"
          }`}
        >
          {somAtivo ? <IconeSom className="size-[18px]" /> : <IconeSomMudo className="size-[18px]" />}
          <span className="hidden sm:inline">{somAtivo ? "Som ligado" : "Ativar som"}</span>
          <span className="sr-only sm:hidden">{somAtivo ? "Som ligado" : "Ativar som"}</span>
        </button>
      }
    >
      <p className="sr-only" aria-live="assertive">
        {anuncio}
      </p>

      <div id="inicio" className="scroll-mt-6">
        <TituloPagina titulo="Recepção" icone={<IconeUsuarioMais className="size-5" />}>
          <StatusAoVivo conectado={fila.conectado} pronto={fila.pronto} />
        </TituloPagina>
        {somAtivo ? null : (
          <p className="mt-3 text-sm text-suave" role="status">
            Ative o som no topo para ouvir quando o médico chamar.
          </p>
        )}

        <form onSubmit={colocar} noValidate className="mt-6 rounded-2xl border border-linha p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="flex-1">
              <label htmlFor="nome" className="block text-xs font-semibold uppercase tracking-[0.12em] text-suave">
                Nome do paciente
              </label>
              <input
                ref={campoNome}
                id="nome"
                name="nome"
                type="text"
                autoComplete="off"
                autoCapitalize="words"
                required
                aria-required="true"
                maxLength={80}
                aria-invalid={Boolean(erroForm)}
                aria-describedby={erroForm ? "erro-nome" : "ajuda-nome"}
                value={nomePaciente}
                onChange={(evento) => setNomePaciente(evento.target.value)}
                placeholder="Ex.: Maria da Silva"
                className="mt-2 w-full rounded-xl border border-linha bg-painel px-4 py-3 text-base text-tinta placeholder:text-suave/80 focus:border-marca focus:bg-white focus:outline-none"
              />
            </div>
            <fieldset>
              <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-suave">Tipo</legend>
              <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-painel p-1">
                {(
                  [
                    ["NORMAL", "Normal"],
                    ["PRIORITARIO", "Prioritário"],
                  ] as const
                ).map(([valor, rotulo]) => (
                  <label
                    key={valor}
                    className={`flex cursor-pointer items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-marca ${
                      prioridade === valor
                        ? valor === "PRIORITARIO"
                          ? "bg-white text-prioridade shadow-sm"
                          : "bg-white text-marca shadow-sm"
                        : "text-suave hover:text-tinta"
                    }`}
                  >
                    <input
                      type="radio"
                      name="prioridade"
                      value={valor}
                      checked={prioridade === valor}
                      onChange={() => setPrioridade(valor)}
                      className="sr-only"
                    />
                    {rotulo}
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              type="submit"
              disabled={enviando}
              className="pressionavel inline-flex items-center justify-center gap-2 rounded-xl bg-marca px-5 py-3 text-base font-semibold text-white hover:bg-marca-forte disabled:opacity-60"
            >
              <IconeMais className="size-5" />
              {enviando ? "Enviando…" : "Colocar na fila"}
            </button>
          </div>
          {erroForm ? (
            <p id="erro-nome" role="alert" className="mt-3 text-sm font-semibold text-prioridade">
              {erroForm}
            </p>
          ) : (
            <p id="ajuda-nome" className="mt-3 text-sm text-suave">
              O nome aparece na tela do médico na hora.
            </p>
          )}
        </form>
      </div>

      <section aria-labelledby="titulo-rapido" className="mt-10">
        <Rotulo id="titulo-rapido">Acesso rápido</Rotulo>
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 xl:grid-cols-4">
          <CartaoRapido destaque rotulo="Último chamado" className="col-span-2 xl:col-span-1">
            {!fila.pronto ? (
              <span className="text-sm text-white/80">Carregando…</span>
            ) : ultimo ? (
              <span key={ultimo.id} className={ultimo.id === ultimoSom ? "chegando block" : "block"}>
                <span className="line-clamp-2 text-2xl font-bold leading-tight [overflow-wrap:anywhere]" translate="no">
                  {ultimo.nome}
                </span>
                <span className="mt-2 block text-sm text-white/85">
                  {rotuloPrioridade(ultimo.prioridade)} · às {formatarHora(ultimo.chamadoEm)}
                </span>
              </span>
            ) : (
              <span className="text-sm leading-relaxed text-white/85">
                Nenhum chamado ainda. Quando o médico chamar, o nome aparece aqui.
              </span>
            )}
          </CartaoRapido>
          <CartaoRapido rotulo="Na fila" rodape={plural(numeros.prioritarios, "prioritário", "prioritários")}>
            <span className="text-3xl font-bold tabular-nums">{numeros.naFila}</span>
            <span className="mt-3">
              <PilhaAvatares pacientes={fila.estado.aguardando} />
            </span>
          </CartaoRapido>
          <CartaoRapido rotulo="Próximo da fila" rodape={fila.estado.aguardando[0] ? "Arraste na fila para mudar" : undefined}>
            {fila.estado.aguardando[0] ? (
              <>
                <span className="line-clamp-2 text-lg font-bold leading-snug [overflow-wrap:anywhere]" translate="no">
                  {fila.estado.aguardando[0].nome}
                </span>
                <span className="mt-2">
                  <Etiqueta prioridade={fila.estado.aguardando[0].prioridade} />
                </span>
              </>
            ) : (
              <span className="text-sm text-suave">Fila vazia.</span>
            )}
          </CartaoRapido>
          <CartaoRapido rotulo="Chamados hoje" rodape="Zera à meia-noite" className="col-span-2 xl:col-span-1">
            <span className="text-3xl font-bold tabular-nums">{numeros.chamados}</span>
          </CartaoRapido>
        </div>
      </section>

      <section id="fila" aria-labelledby="titulo-fila" className="mt-10 scroll-mt-6">
        <Rotulo
          id="titulo-fila"
          lado={busca ? `Buscando “${busca}”. Limpe a busca para mudar a ordem.` : "Arraste para mudar a ordem"}
        >
          Fila de espera
        </Rotulo>
        {erroOrdem ? (
          <p className="mt-3 text-sm font-semibold text-prioridade" role="alert">
            {erroOrdem}
          </p>
        ) : null}
        {!fila.pronto ? (
          <p className="mt-4 text-sm text-suave" role="status">
            Carregando a fila…
          </p>
        ) : busca ? (
          <TabelaPacientes
            rotulo="Fila de espera"
            pacientes={filtrar(fila.estado.aguardando, busca)}
            modo="fila"
            agora={agora}
            vazio="Nenhum nome na fila com essa busca."
          />
        ) : (
          <FilaArrastavel
            pacientes={fila.estado.aguardando}
            agora={agora}
            aoMover={mudarOrdem}
            vazio="Ninguém na fila. Use o campo acima para colocar um nome."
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
        {fila.erro ? (
          <p className="mt-4 text-sm font-semibold text-prioridade" role="alert">
            {fila.erro}
          </p>
        ) : null}
      </section>
    </Casca>
  );
}
