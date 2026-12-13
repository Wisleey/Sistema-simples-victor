import { Logo } from "@/components/casca";

export function AvisoConfig({
  tipo,
}: {
  tipo: "sem-configuracao" | "sem-banco";
}) {
  const texto =
    tipo === "sem-configuracao"
      ? "Falta o JWT_SECRET no arquivo .env. Use um segredo com pelo menos 32 caracteres e reinicie o servidor."
      : "Não consegui conectar ao banco. Confira as URLs da Neon no arquivo .env.";

  return (
    <main className="flex min-h-dvh items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-[28px] bg-white p-8 shadow-[0_30px_80px_-30px_rgba(10,30,80,0.55)] sm:p-10">
        <Logo />
        <h1 className="mt-8 text-2xl font-bold tracking-tight text-marca">O sistema ainda não está pronto</h1>
        <p className="mt-3 rounded-xl bg-prioridade-suave px-4 py-3 text-sm font-semibold text-prioridade" role="status">
          {texto}
        </p>
      </div>
    </main>
  );
}
