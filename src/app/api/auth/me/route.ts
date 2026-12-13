import { json } from "@/lib/http";
import { exigirApi } from "@/lib/sessao";

export const runtime = "nodejs";

export async function GET() {
  const acesso = await exigirApi();
  if (acesso.resposta) return acesso.resposta;
  const { nome, papel, email } = acesso.usuario;
  return json({ nome, papel, email });
}
