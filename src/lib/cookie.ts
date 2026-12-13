export const NOME_COOKIE = "victor_sessao";
export const DURACAO_SEGUNDOS = 60 * 60 * 12;

export function opcoesCookie() {
  return {
    httpOnly: true as const,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACAO_SEGUNDOS,
  };
}
