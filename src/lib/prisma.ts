import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";
import { ConfiguracaoError } from "@/lib/http";

const globalPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function obterPrisma() {
  if (globalPrisma.prisma) return globalPrisma.prisma;
  const url = process.env.DATABASE_URL?.trim();
  if (!url || url.includes("placeholder")) {
    throw new ConfiguracaoError(
      "Não consegui conectar ao banco. Confira as URLs da Neon no arquivo .env.",
    );
  }
  const adapter = new PrismaNeon({ connectionString: url });
  const prisma = new PrismaClient({ adapter });
  globalPrisma.prisma = prisma;
  return prisma;
}
