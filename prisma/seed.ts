import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client";
import { esquemaNome, senhaAceita } from "../src/lib/validacao";

config({ path: ".env" });
config({ path: ".env.local", override: true });

const url = process.env.DATABASE_URL?.trim();
if (!url || url.includes("placeholder")) {
  throw new Error("Defina DATABASE_URL com a URL da Neon antes de criar as contas.");
}

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString: url }) });

function exigir(nome: string) {
  const valor = process.env[nome]?.trim();
  if (!valor) {
    throw new Error(`Defina ${nome} no arquivo .env antes de criar as contas.`);
  }
  return valor;
}

async function gravar(papel: "RECEPCAO" | "MEDICO", prefixo: "RECEPCAO" | "MEDICO") {
  const nomeBruto = exigir(`SEED_${prefixo}_NOME`);
  const nome = esquemaNome.safeParse(nomeBruto);
  if (!nome.success) {
    throw new Error(`SEED_${prefixo}_NOME: ${nome.error.issues[0]?.message ?? "Nome inválido."}`);
  }
  const email = exigir(`SEED_${prefixo}_EMAIL`).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    throw new Error(`SEED_${prefixo}_EMAIL precisa ser um e-mail válido.`);
  }
  const senha = exigir(`SEED_${prefixo}_SENHA`);
  const senhaInvalida = senhaAceita(senha);
  if (senhaInvalida) throw new Error(`SEED_${prefixo}_SENHA: ${senhaInvalida}`);

  const senhaHash = await bcrypt.hash(senha, 12);
  const usuario = await prisma.usuario.upsert({
    where: { email },
    update: { nome: nome.data, senhaHash, papel, ativo: true },
    create: { nome: nome.data, email, senhaHash, papel },
  });
  await prisma.sessao.updateMany({
    where: { usuarioId: usuario.id, revogada: false },
    data: { revogada: true },
  });
  console.log(`Conta pronta: ${email} (${papel})`);
}

async function main() {
  const emailRecepcao = exigir("SEED_RECEPCAO_EMAIL").toLowerCase();
  const emailMedico = exigir("SEED_MEDICO_EMAIL").toLowerCase();
  if (emailRecepcao === emailMedico) {
    throw new Error("A recepção e o médico precisam de e-mails diferentes.");
  }
  await gravar("RECEPCAO", "RECEPCAO");
  await gravar("MEDICO", "MEDICO");
}

main()
  .catch((erro: unknown) => {
    const mensagem = erro instanceof Error ? erro.message : "Falha ao criar as contas.";
    console.error(mensagem);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
