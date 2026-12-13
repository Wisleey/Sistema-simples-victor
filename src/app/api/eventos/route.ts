import { assinar } from "@/lib/eventos";
import { exigirApi } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const acesso = await exigirApi();
  if (acesso.resposta) return acesso.resposta;

  const encoder = new TextEncoder();
  let limpar = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const enviar = (pedaço: string) => {
        try {
          controller.enqueue(encoder.encode(pedaço));
        } catch {
          limpar();
        }
      };

      enviar("retry: 3000\n\n");
      const cancelar = assinar((evento) => {
        const dados = "paciente" in evento ? evento.paciente : {};
        enviar(`event: ${evento.tipo}\ndata: ${JSON.stringify(dados)}\n\n`);
      });
      const pulso = setInterval(() => enviar(": pulso\n\n"), 20000);
      limpar = () => {
        clearInterval(pulso);
        cancelar();
      };
      req.signal.addEventListener("abort", () => {
        limpar();
        try {
          controller.close();
        } catch {
          /* a conexão já fechou */
        }
      });
    },
    cancel() {
      limpar();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
