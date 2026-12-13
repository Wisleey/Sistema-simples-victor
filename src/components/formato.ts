"use client";

import { useEffect, useState } from "react";
import type { EstadoFila, PacienteFila } from "@/lib/tipos";

export function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  const primeira = partes[0]?.[0] ?? "";
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? "") : "";
  return (primeira + ultima).toUpperCase();
}

export function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function filtrar(lista: PacienteFila[], busca: string) {
  const termo = normalizar(busca);
  if (!termo) return lista;
  return lista.filter((paciente) => normalizar(paciente.nome).includes(termo));
}

export function formatarEspera(desdeIso: string, agora: number) {
  const minutos = Math.max(0, Math.floor((agora - new Date(desdeIso).getTime()) / 60000));
  if (minutos < 1) return "agora";
  if (minutos < 60) return `${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto ? `${horas} h ${resto} min` : `${horas} h`;
}

export function useAgora(intervalo = 30000) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const relogio = setInterval(() => setAgora(Date.now()), intervalo);
    return () => clearInterval(relogio);
  }, [intervalo]);
  return agora;
}

export function contar(estado: EstadoFila) {
  const prioritarios = estado.aguardando.filter((item) => item.prioridade === "PRIORITARIO").length;
  const naFila = estado.aguardando.length;
  const chamados = estado.chamados.length;
  return { prioritarios, naFila, chamados, total: naFila + chamados };
}

export function plural(n: number, um: string, varios: string) {
  return n === 1 ? `1 ${um}` : `${n} ${varios}`;
}
