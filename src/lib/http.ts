import { NextResponse } from "next/server";

export function json(dados: unknown, status = 200) {
  return NextResponse.json(dados, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export class CorpoInvalido extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "CorpoInvalido";
  }
}

export class ConfiguracaoError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ConfiguracaoError";
  }
}

export async function lerCorpo(req: Request) {
  const tipo = req.headers.get("content-type") ?? "";
  if (!tipo.toLowerCase().includes("application/json")) {
    throw new CorpoInvalido("Envie os dados em JSON.");
  }
  const texto = await req.text();
  if (texto.length > 4000) {
    throw new CorpoInvalido("Os dados passaram do tamanho permitido.");
  }
  try {
    return JSON.parse(texto) as unknown;
  } catch {
    throw new CorpoInvalido("Não consegui ler os dados enviados.");
  }
}

export function mesmaOrigem(req: Request) {
  const origem = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origem || !host) return false;
  try {
    return new URL(origem).host === host;
  } catch {
    return false;
  }
}

export function barrarOrigem(req: Request) {
  if (!mesmaOrigem(req)) {
    return json({ erro: "A origem do pedido não confere." }, 403);
  }
  return null;
}
