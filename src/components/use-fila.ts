"use client";

import { useEffect, useRef, useState } from "react";
import { lerPaciente } from "@/lib/eventos";
import { ordenarFila } from "@/lib/horario";
import { posicaoEntre } from "@/lib/posicao";
import type { EstadoFila, PacienteFila } from "@/lib/tipos";

export async function pedir<T>(url: string, init?: RequestInit) {
  try {
    const resposta = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body ? { "content-type": "application/json" } : {}),
        ...init?.headers,
      },
      cache: "no-store",
    });
    const corpo = (await resposta.json().catch(() => null)) as ({ erro?: string } & T) | null;
    if (!resposta.ok) {
      if (resposta.status === 401 && !url.startsWith("/api/auth/login")) {
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
        window.location.href = "/login";
      }
      return {
        ok: false as const,
        status: resposta.status,
        erro: corpo?.erro || "Não foi possível completar.",
      };
    }
    return { ok: true as const, dados: corpo as T };
  } catch {
    return { ok: false as const, status: 0, erro: "Sem conexão com o servidor." };
  }
}

export function useFila(aoChamar?: (paciente: PacienteFila) => void) {
  const [estado, setEstado] = useState<EstadoFila>({ aguardando: [], chamados: [] });
  const [pronto, setPronto] = useState(false);
  const [conectado, setConectado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const aoChamarRef = useRef(aoChamar);
  const ocultos = useRef(new Set<string>());
  const vistos = useRef(new Set<string>());
  const primeiro = useRef(true);
  const carregarRef = useRef<() => Promise<void>>(async () => {});
  aoChamarRef.current = aoChamar;

  function anunciar(lista: PacienteFila[], permitirSom: boolean) {
    for (const item of lista) {
      if (permitirSom && !vistos.current.has(item.id)) aoChamarRef.current?.(item);
      vistos.current.add(item.id);
    }
  }

  useEffect(() => {
    let vivo = true;

    async function carregar() {
      const resultado = await pedir<EstadoFila>("/api/pacientes");
      if (!vivo) return;
      if (!resultado.ok) {
        if (resultado.status !== 401) setErro(resultado.erro);
        return;
      }
      const permitirSom = !primeiro.current;
      primeiro.current = false;
      setErro(null);
      setEstado((atual) => {
        const chamadosLocais = atual.chamados.filter(
          (item) => !resultado.dados.chamados.some((remoto) => remoto.id === item.id),
        );
        const chamados = [...chamadosLocais, ...resultado.dados.chamados];
        const idsChamados = new Set([
          ...chamados.map((item) => item.id),
          ...resultado.dados.chamados.map((item) => item.id),
        ]);
        const aguardandoServidor = resultado.dados.aguardando.filter(
          (item) => !idsChamados.has(item.id) && !ocultos.current.has(item.id),
        );
        const aguardandoLocais = atual.aguardando.filter(
          (item) =>
            !aguardandoServidor.some((remoto) => remoto.id === item.id) &&
            !idsChamados.has(item.id) &&
            !ocultos.current.has(item.id),
        );
        return {
          aguardando: ordenarFila([...aguardandoServidor, ...aguardandoLocais]),
          chamados,
        };
      });
      anunciar(resultado.dados.chamados, permitirSom);
      setPronto(true);
    }

    carregarRef.current = carregar;
    const fonte = new EventSource("/api/eventos");
    fonte.onopen = () => {
      if (!vivo) return;
      setConectado(true);
      void carregar();
    };
    fonte.onerror = () => {
      if (vivo) setConectado(false);
    };
    fonte.addEventListener("paciente:criado", (evento) => {
      const paciente = lerPaciente((evento as MessageEvent).data);
      if (!paciente || !vivo || ocultos.current.has(paciente.id)) return;
      setEstado((atual) => {
        if (atual.chamados.some((item) => item.id === paciente.id)) return atual;
        if (atual.aguardando.some((item) => item.id === paciente.id)) return atual;
        return { ...atual, aguardando: ordenarFila([...atual.aguardando, paciente]) };
      });
    });
    fonte.addEventListener("fila:reordenada", () => {
      if (vivo) void carregar();
    });
    fonte.addEventListener("paciente:chamado", (evento) => {
      const paciente = lerPaciente((evento as MessageEvent).data);
      if (!paciente || !vivo) return;
      ocultos.current.add(paciente.id);
      setEstado((atual) => ({
        aguardando: atual.aguardando.filter((item) => item.id !== paciente.id),
        chamados: [paciente, ...atual.chamados.filter((item) => item.id !== paciente.id)],
      }));
      anunciar([paciente], true);
    });

    return () => {
      vivo = false;
      fonte.close();
    };
  }, []);

  return {
    estado,
    pronto,
    conectado,
    erro,
    inserir(paciente: PacienteFila) {
      setEstado((atual) => {
        if (atual.aguardando.some((item) => item.id === paciente.id)) return atual;
        if (atual.chamados.some((item) => item.id === paciente.id)) return atual;
        return { ...atual, aguardando: ordenarFila([...atual.aguardando, paciente]) };
      });
    },
    ocultar(id: string) {
      ocultos.current.add(id);
      setEstado((atual) => ({
        ...atual,
        aguardando: atual.aguardando.filter((item) => item.id !== id),
      }));
    },
    // Muda a ordem na tela na hora; o servidor confirma e avisa as outras telas.
    mover(id: string, antesDe: string | null) {
      setEstado((atual) => {
        const item = atual.aguardando.find((paciente) => paciente.id === id);
        if (!item) return atual;
        const resto = atual.aguardando.filter((paciente) => paciente.id !== id);
        const indice = antesDe === null ? resto.length : resto.findIndex((paciente) => paciente.id === antesDe);
        if (indice < 0) return atual;
        const posicao = posicaoEntre(resto[indice - 1]?.posicao, resto[indice]?.posicao);
        const aguardando = [...resto];
        aguardando.splice(indice, 0, { ...item, posicao });
        return { ...atual, aguardando };
      });
    },
    revelar(id: string) {
      ocultos.current.delete(id);
    },
    recarregar() {
      return carregarRef.current();
    },
  };
}
