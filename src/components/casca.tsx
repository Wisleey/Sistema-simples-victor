"use client";

import { useEffect, useState, type ReactNode } from "react";
import { iniciais } from "@/components/formato";
import { IconeBusca, IconeMenu, IconeSair, IconeSino, IconeX } from "@/components/icones";

export type ItemMenu = { id: string; rotulo: string; icone: ReactNode };

export type Medidor = {
  rotulo: string;
  icone: ReactNode;
  valor: number;
  total: number;
  texto: string;
};

type Props = {
  setor: string;
  nome: string;
  menu: ItemMenu[];
  acao: { rotulo: string; icone: ReactNode; aoClicar: () => void; desativada?: boolean };
  medidores: Medidor[];
  busca: string;
  aoBuscar: (valor: string) => void;
  topo?: ReactNode;
  children: ReactNode;
};

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={`grid size-9 place-items-center rounded-xl ${claro ? "bg-white text-marca" : "bg-marca text-white"}`}
      >
        <IconeSino className="size-5" />
      </span>
      <span className={`text-xl font-bold tracking-tight ${claro ? "text-white" : "text-marca"}`}>
        Chamada
      </span>
    </span>
  );
}

export function Avatar({ nome, className = "size-9 text-sm" }: { nome: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-marca font-semibold text-white ${className}`}
    >
      {iniciais(nome)}
    </span>
  );
}

function CampoBusca({ busca, aoBuscar, id }: { busca: string; aoBuscar: (v: string) => void; id: string }) {
  return (
    <label htmlFor={id} className="flex w-full items-center gap-2.5 rounded-full bg-painel px-4 py-2.5">
      <IconeBusca className="size-[18px] shrink-0 text-suave" />
      <span className="sr-only">Buscar paciente</span>
      <input
        id={id}
        type="search"
        autoComplete="off"
        placeholder="Buscar paciente…"
        value={busca}
        onChange={(evento) => aoBuscar(evento.target.value)}
        className="w-full min-w-0 bg-transparent text-sm text-tinta placeholder:text-suave focus:outline-none"
      />
    </label>
  );
}

function useTelaLarga() {
  const [larga, setLarga] = useState(true);
  useEffect(() => {
    const consulta = window.matchMedia("(min-width: 1024px)");
    const atualizar = () => setLarga(consulta.matches);
    atualizar();
    consulta.addEventListener("change", atualizar);
    return () => consulta.removeEventListener("change", atualizar);
  }, []);
  return larga;
}

export function Casca({ setor, nome, menu, acao, medidores, busca, aoBuscar, topo, children }: Props) {
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(menu[0]?.id);
  const [saindo, setSaindo] = useState(false);
  const larga = useTelaLarga();

  useEffect(() => {
    if (!aberto) return;
    const fechar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setAberto(false);
    };
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto]);

  async function sair() {
    setSaindo(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    window.location.href = "/login";
  }

  return (
    <div className="min-h-dvh lg:p-6">
      <div className="mx-auto flex min-h-dvh max-w-[1400px] flex-col overflow-hidden bg-white lg:h-[calc(100dvh-3rem)] lg:min-h-0 lg:rounded-[32px] lg:shadow-[0_30px_80px_-30px_rgba(10,30,80,0.55)]">
        <header className="flex items-center gap-3 border-b border-linha px-4 py-3.5 sm:px-6 lg:border-0 lg:px-8 lg:py-5">
          <button
            type="button"
            onClick={() => setAberto(true)}
            aria-label="Abrir menu"
            aria-expanded={aberto}
            className="pressionavel -ml-1 grid size-10 place-items-center rounded-full text-tinta hover:bg-painel lg:hidden"
          >
            <IconeMenu className="size-6" />
          </button>
          <div className="lg:w-56">
            <Logo />
          </div>
          <div className="hidden max-w-md flex-1 md:block">
            <CampoBusca id="busca-topo" busca={busca} aoBuscar={aoBuscar} />
          </div>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            {topo}
            <span className="hidden text-right sm:block">
              <span className="block max-w-40 truncate text-sm font-semibold text-tinta">{nome}</span>
              <span className="block text-xs text-suave">{setor}</span>
            </span>
            <Avatar nome={nome} />
          </div>
        </header>

        <div className="relative flex min-h-0 flex-1">
          {aberto && !larga ? (
            <div
              aria-hidden="true"
              onClick={() => setAberto(false)}
              className="fixed inset-0 z-30 bg-tinta/40"
            />
          ) : null}
          <aside
            inert={!larga && !aberto}
            aria-label="Menu"
            className={`sobre-marca fixed inset-y-0 left-0 z-40 flex w-72 flex-col overflow-y-auto bg-marca text-white transition-transform duration-300 ease-gaveta lg:static lg:z-auto lg:w-64 lg:shrink-0 lg:translate-x-0 lg:rounded-tr-[48px] ${
              aberto ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between px-6 pt-5 lg:hidden">
              <Logo claro />
              <button
                type="button"
                onClick={() => setAberto(false)}
                aria-label="Fechar menu"
                className="pressionavel grid size-10 place-items-center rounded-full hover:bg-white/10"
              >
                <IconeX className="size-6" />
              </button>
            </div>

            <div className="px-6 pt-8 lg:pt-10">
              <button
                type="button"
                onClick={() => {
                  setAberto(false);
                  acao.aoClicar();
                }}
                disabled={acao.desativada}
                className="pressionavel flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-marca shadow-[0_8px_20px_-10px_rgba(0,0,0,0.45)] hover:bg-marca-suave disabled:opacity-60"
              >
                {acao.icone}
                {acao.rotulo}
              </button>
            </div>

            <nav className="mt-8">
              <ul className="flex flex-col">
                {menu.map((item) => {
                  const atual = item.id === ativo;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        aria-current={atual ? "true" : undefined}
                        onClick={() => {
                          setAtivo(item.id);
                          setAberto(false);
                        }}
                        className={`relative flex items-center gap-3.5 px-8 py-3 text-sm transition-colors duration-150 ${
                          atual ? "font-semibold text-white" : "text-white/75 hover:text-white"
                        }`}
                      >
                        {atual ? (
                          <span aria-hidden="true" className="absolute left-0 h-6 w-1 rounded-r-full bg-white" />
                        ) : null}
                        {item.icone}
                        {item.rotulo}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-auto px-8 pt-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                Resumo de hoje
              </p>
              <ul className="mt-4 flex flex-col gap-5">
                {medidores.map((medidor) => {
                  const parte = medidor.total > 0 ? Math.min(100, (medidor.valor / medidor.total) * 100) : 0;
                  return (
                    <li key={medidor.rotulo}>
                      <p className="flex items-center gap-2.5 text-sm font-semibold">
                        {medidor.icone}
                        {medidor.rotulo}
                      </p>
                      <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/25">
                        <span
                          className="block h-full rounded-full bg-white transition-[width] duration-500 ease-saida"
                          style={{ width: `${parte}%` }}
                        />
                      </span>
                      <p className="mt-1.5 text-xs text-white/75">{medidor.texto}</p>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="px-8 pb-7 pt-8">
              <button
                type="button"
                onClick={sair}
                disabled={saindo}
                className="pressionavel flex items-center gap-2.5 text-sm font-semibold text-white/90 hover:text-white disabled:opacity-60"
              >
                <IconeSair className="size-[18px]" />
                {saindo ? "Saindo…" : "Sair da conta"}
              </button>
            </div>
          </aside>

          <main className="rolagem min-w-0 flex-1 overflow-y-auto px-4 pb-12 pt-5 sm:px-6 lg:px-10 lg:pt-3">
            <div className="mb-5 md:hidden">
              <CampoBusca id="busca-celular" busca={busca} aoBuscar={aoBuscar} />
            </div>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
