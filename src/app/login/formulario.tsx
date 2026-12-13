"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/casca";
import { IconeEstetoscopio, IconeUsuarioMais } from "@/components/icones";
import { pedir } from "@/components/use-fila";
import type { Papel } from "@/lib/tipos";
import { esquemaCadastro, esquemaLogin } from "@/lib/validacao";

type Modo = "login" | "cadastro";

const DURACAO_TROCA = 820;

const campo =
  "mt-2 w-full rounded-xl border border-linha bg-painel px-4 py-3 text-base text-tinta focus:border-marca focus:bg-white focus:outline-none";
const rotuloCampo = "block text-xs font-semibold uppercase tracking-[0.12em] text-suave";
const botaoPrincipal =
  "pressionavel mt-7 w-full rounded-full bg-marca px-5 py-3.5 text-base font-semibold text-white shadow-[0_12px_24px_-14px_rgba(31,91,208,0.9)] hover:bg-marca-forte disabled:opacity-60";
const botaoTroca = "pressionavel font-semibold text-marca underline-offset-4 hover:underline disabled:opacity-60";

function irParaPainel(papel: Papel) {
  window.location.href = papel === "RECEPCAO" ? "/recepcao" : "/medico";
}

function FormEntrar({ aviso, aoTrocar, travado }: { aviso: string | null; aoTrocar: () => void; travado: boolean }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const validado = esquemaLogin.safeParse({ email, senha });
    if (!validado.success) {
      setErro(validado.error.issues[0]?.message ?? "Confira e-mail e senha.");
      return;
    }
    setEnviando(true);
    setErro(null);
    const resultado = await pedir<{ papel: Papel }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(validado.data),
    });
    if (!resultado.ok) {
      setErro(resultado.erro);
      setEnviando(false);
      return;
    }
    irParaPainel(resultado.dados.papel);
  }

  return (
    <form onSubmit={entrar} noValidate>
      <h2 className="text-[28px] font-bold leading-none tracking-tight text-marca">Entrar</h2>
      <p className="mt-2 text-sm text-suave">Use o e-mail da recepção ou do consultório.</p>
      {aviso ? (
        <p className="mt-5 rounded-xl bg-prioridade-suave px-4 py-3 text-sm font-semibold text-prioridade" role="status">
          {aviso}
        </p>
      ) : null}
      <div className="mt-7">
        <label htmlFor="email" className={rotuloCampo}>
          E-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          autoFocus
          spellCheck={false}
          required
          aria-invalid={Boolean(erro)}
          aria-describedby={erro ? "erro-login" : undefined}
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          className={campo}
        />
      </div>
      <div className="mt-5">
        <label htmlFor="senha" className={rotuloCampo}>
          Senha
        </label>
        <input
          id="senha"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(erro)}
          aria-describedby={erro ? "erro-login" : undefined}
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          className={campo}
        />
      </div>
      {erro ? (
        <p id="erro-login" role="alert" className="mt-4 text-sm font-semibold text-prioridade">
          {erro}
        </p>
      ) : null}
      <button type="submit" disabled={enviando} className={botaoPrincipal}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>
      <p className="mt-6 text-center text-sm text-suave">
        Ainda não tem conta?{" "}
        <button type="button" onClick={aoTrocar} disabled={travado} className={botaoTroca}>
          Cadastrar
        </button>
      </p>
    </form>
  );
}

function FormCadastro({ aoTrocar, travado }: { aoTrocar: () => void; travado: boolean }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [papel, setPapel] = useState<Papel | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function cadastrar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const validado = esquemaCadastro.safeParse({ nome, email, senha, papel });
    if (!validado.success) {
      setErro(validado.error.issues[0]?.message ?? "Confira os dados.");
      return;
    }
    setEnviando(true);
    setErro(null);
    const resultado = await pedir<{ papel: Papel }>("/api/auth/cadastro", {
      method: "POST",
      body: JSON.stringify(validado.data),
    });
    if (!resultado.ok) {
      setErro(resultado.erro);
      setEnviando(false);
      return;
    }
    irParaPainel(resultado.dados.papel);
  }

  const descreve = erro ? "erro-cadastro" : undefined;

  return (
    <form onSubmit={cadastrar} noValidate>
      <h2 className="text-[28px] font-bold leading-none tracking-tight text-marca">Criar conta</h2>
      <p className="mt-2 text-sm text-suave">Escolha se você é do consultório ou da recepção.</p>
      <div className="mt-6">
        <label htmlFor="cad-nome" className={rotuloCampo}>
          Nome
        </label>
        <input
          id="cad-nome"
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          required
          maxLength={80}
          aria-describedby={descreve}
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
          className={campo}
        />
      </div>
      <div className="mt-4">
        <label htmlFor="cad-email" className={rotuloCampo}>
          E-mail
        </label>
        <input
          id="cad-email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          required
          aria-describedby={descreve}
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          className={campo}
        />
      </div>
      <div className="mt-4">
        <label htmlFor="cad-senha" className={rotuloCampo}>
          Senha
        </label>
        <input
          id="cad-senha"
          type="password"
          autoComplete="new-password"
          required
          aria-describedby={erro ? "erro-cadastro" : "ajuda-senha"}
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          className={campo}
        />
        <p id="ajuda-senha" className="mt-1.5 text-xs text-suave">
          6 caracteres ou mais, com letra e número.
        </p>
      </div>
      <fieldset className="mt-4">
        <legend className={rotuloCampo}>Papel</legend>
        <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-painel p-1">
          {(
            [
              ["MEDICO", "Médico", IconeEstetoscopio],
              ["RECEPCAO", "Funcionário", IconeUsuarioMais],
            ] as const
          ).map(([valor, rotulo, Icone]) => (
            <label
              key={valor}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-marca ${
                papel === valor ? "bg-white text-marca shadow-sm" : "text-suave hover:text-tinta"
              }`}
            >
              <input
                type="radio"
                name="papel"
                value={valor}
                checked={papel === valor}
                onChange={() => setPapel(valor)}
                className="sr-only"
              />
              <Icone className="size-[18px]" />
              {rotulo}
            </label>
          ))}
        </div>
      </fieldset>
      {erro ? (
        <p id="erro-cadastro" role="alert" className="mt-4 text-sm font-semibold text-prioridade">
          {erro}
        </p>
      ) : null}
      <button type="submit" disabled={enviando} className={`${botaoPrincipal} mt-6`}>
        {enviando ? "Criando conta…" : "Criar conta"}
      </button>
      <p className="mt-5 text-center text-sm text-suave">
        Já tem conta?{" "}
        <button type="button" onClick={aoTrocar} disabled={travado} className={botaoTroca}>
          Entrar
        </button>
      </p>
    </form>
  );
}

export function FormularioLogin({ aviso }: { aviso: string | null }) {
  // modo: para onde os painéis vão. conteudo: qual formulário aparece (troca no meio do giro).
  const [modo, setModo] = useState<Modo>("login");
  const [conteudo, setConteudo] = useState<Modo>("login");
  const [animou, setAnimou] = useState(false);
  const [travado, setTravado] = useState(false);
  const areaForm = useRef<HTMLDivElement>(null);
  const relogios = useRef<number[]>([]);

  useEffect(() => () => relogios.current.forEach((id) => window.clearTimeout(id)), []);

  function trocar() {
    if (travado) return;
    const destino: Modo = modo === "login" ? "cadastro" : "login";
    const comGiro = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches;
    setAnimou(true);
    setModo(destino);
    if (!comGiro) {
      setConteudo(destino);
      requestAnimationFrame(() => areaForm.current?.querySelector("input")?.focus());
      return;
    }
    setTravado(true);
    relogios.current.push(
      window.setTimeout(() => setConteudo(destino), DURACAO_TROCA / 2),
      window.setTimeout(() => {
        setTravado(false);
        areaForm.current?.querySelector("input")?.focus();
      }, DURACAO_TROCA),
    );
  }

  const animacao = animou ? (modo === "cadastro" ? "anim-ida" : "anim-volta") : "";

  return (
    <main className="flex min-h-dvh items-center justify-center sm:p-6">
      <div
        className={`palco relative grid w-full max-w-4xl bg-white sm:rounded-[32px] sm:shadow-[0_30px_80px_-30px_rgba(10,30,80,0.55)] md:min-h-[640px] md:grid-cols-2 ${
          modo === "cadastro" ? "em-cadastro" : ""
        } ${animacao}`}
      >
        <div
          className={`painel-azul sobre-marca relative z-10 flex flex-col bg-marca px-7 py-8 text-white transition-[border-radius] duration-300 sm:rounded-t-[32px] sm:px-10 sm:py-10 ${
            conteudo === "cadastro"
              ? "md:rounded-tl-none md:rounded-tr-[32px] md:rounded-br-[32px] md:rounded-bl-[48px]"
              : "md:rounded-tl-[32px] md:rounded-tr-none md:rounded-br-[48px] md:rounded-bl-[32px]"
          }`}
        >
          <Logo claro />
          <h1 className="mt-10 text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:mt-auto">
            Fila da recepção e chamada do consultório
          </h1>
          <ul className="mt-6 flex flex-col gap-4 text-sm text-white/85">
            <li className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/15">
                <IconeUsuarioMais className="size-[18px]" />
              </span>
              A recepção coloca o nome na fila.
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/15">
                <IconeEstetoscopio className="size-[18px]" />
              </span>
              O médico toca no nome e a recepção ouve o aviso.
            </li>
          </ul>
        </div>

        <div
          className={`painel-form relative z-0 flex flex-col justify-center bg-white px-7 py-9 sm:rounded-b-[32px] sm:px-10 sm:py-12 ${
            conteudo === "cadastro"
              ? "md:rounded-tl-[32px] md:rounded-tr-none md:rounded-br-none md:rounded-bl-[32px]"
              : "md:rounded-tl-none md:rounded-tr-[32px] md:rounded-br-[32px] md:rounded-bl-none"
          }`}
        >
          <div key={conteudo} ref={areaForm} className="troca-conteudo">
            {conteudo === "login" ? (
              <FormEntrar aviso={aviso} aoTrocar={trocar} travado={travado} />
            ) : (
              <FormCadastro aoTrocar={trocar} travado={travado} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
