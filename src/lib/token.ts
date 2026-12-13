import { jwtVerify, SignJWT } from "jose";
import type { Papel } from "@/lib/tipos";
import { ConfiguracaoError } from "@/lib/http";

export type PayloadToken = {
  sub: string;
  sid: string;
  papel: Papel;
  nome: string;
};

function chave() {
  const valor = process.env.JWT_SECRET?.trim();
  if (!valor || valor.length < 32 || valor.toLowerCase().includes("troque-este")) {
    return null;
  }
  return new TextEncoder().encode(valor);
}

export function segredoConfigurado() {
  return chave() !== null;
}

export async function assinar(payload: PayloadToken) {
  const segredo = chave();
  if (!segredo) {
    throw new ConfiguracaoError(
      "Falta o JWT_SECRET no arquivo .env. Use um segredo com pelo menos 32 caracteres.",
    );
  }
  return new SignJWT({
    sid: payload.sid,
    papel: payload.papel,
    nome: payload.nome,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("12h")
    .setIssuer("chamada")
    .setAudience("chamada")
    .sign(segredo);
}

export async function verificar(token: string): Promise<PayloadToken | null> {
  const segredo = chave();
  if (!segredo) return null;
  try {
    const { payload } = await jwtVerify(token, segredo, {
      issuer: "chamada",
      audience: "chamada",
      algorithms: ["HS256"],
    });
    const papel = payload.papel;
    if (papel !== "RECEPCAO" && papel !== "MEDICO") return null;
    if (typeof payload.sub !== "string" || typeof payload.sid !== "string") return null;
    if (typeof payload.nome !== "string" || payload.nome.length > 80) return null;
    return { sub: payload.sub, sid: payload.sid, papel, nome: payload.nome };
  } catch {
    return null;
  }
}
