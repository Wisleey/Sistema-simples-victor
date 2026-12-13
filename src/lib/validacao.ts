import { z } from "zod";

export function colapsar(valor: string) {
  return valor.normalize("NFC").replace(/\s+/g, " ").trim();
}

export const esquemaNome = z
  .string()
  .transform(colapsar)
  .pipe(
    z
      .string()
      .min(2, "O nome precisa de pelo menos 2 letras.")
      .max(80, "O nome pode ter no máximo 80 caracteres.")
      .regex(/^[\p{L}][\p{L}\p{M} .'\-]*$/u, "Use só letras no nome."),
  );

export const esquemaPaciente = z.object({
  nome: esquemaNome,
  prioridade: z.union([z.literal("NORMAL"), z.literal("PRIORITARIO")], {
    errorMap: () => ({ message: "Escolha normal ou prioritário." }),
  }),
});

export const esquemaLogin = z.object({
  email: z
    .string()
    .trim()
    .max(120, "E-mail longo demais.")
    .email("Informe um e-mail válido.")
    .transform((valor) => valor.toLowerCase()),
  senha: z.string().min(1, "Informe a senha.").max(200, "Senha longa demais."),
});

export const esquemaCadastro = z.object({
  nome: esquemaNome,
  email: esquemaLogin.shape.email,
  senha: z.string().superRefine((valor, contexto) => {
    const problema = senhaAceita(valor);
    if (problema) contexto.addIssue({ code: z.ZodIssueCode.custom, message: problema });
  }),
  papel: z.union([z.literal("RECEPCAO"), z.literal("MEDICO")], {
    errorMap: () => ({ message: "Escolha médico ou funcionário." }),
  }),
});

export function senhaAceita(senha: string) {
  if (senha.length < 6) return "A senha precisa de 6 caracteres ou mais.";
  if (senha.length > 200) return "A senha é longa demais.";
  if (!/[A-Za-zÀ-ÿ]/.test(senha)) return "A senha precisa de pelo menos uma letra.";
  if (!/\d/.test(senha)) return "A senha precisa de pelo menos um número.";
  return null;
}
