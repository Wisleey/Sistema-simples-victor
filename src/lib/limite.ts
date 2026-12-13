const JANELA_MS = 15 * 60 * 1000;
const LIMITE_EMAIL = 8;
const LIMITE_GLOBAL = 40;

type Balde = { vezes: number; desde: number };

const globalLimite = globalThis as unknown as {
  limiteEmails?: Map<string, Balde>;
  limiteGlobal?: Balde;
};

function emails() {
  if (!globalLimite.limiteEmails) globalLimite.limiteEmails = new Map();
  return globalLimite.limiteEmails;
}

function balde(mapa: Map<string, Balde>, chave: string) {
  const agora = Date.now();
  const atual = mapa.get(chave);
  if (!atual || agora - atual.desde > JANELA_MS) {
    const novo = { vezes: 0, desde: agora };
    mapa.set(chave, novo);
    return novo;
  }
  return atual;
}

function globalBalde() {
  const agora = Date.now();
  if (!globalLimite.limiteGlobal || agora - globalLimite.limiteGlobal.desde > JANELA_MS) {
    globalLimite.limiteGlobal = { vezes: 0, desde: agora };
  }
  return globalLimite.limiteGlobal;
}

export function loginBloqueado(email: string) {
  const porEmail = balde(emails(), email);
  return porEmail.vezes >= LIMITE_EMAIL || globalBalde().vezes >= LIMITE_GLOBAL;
}

export function anotarFalhaLogin(email: string) {
  balde(emails(), email).vezes += 1;
  globalBalde().vezes += 1;
}

const LIMITE_CADASTRO = 10;
const globalCadastro = globalThis as unknown as { limiteCadastro?: Balde };

function baldeCadastro() {
  const agora = Date.now();
  if (!globalCadastro.limiteCadastro || agora - globalCadastro.limiteCadastro.desde > JANELA_MS) {
    globalCadastro.limiteCadastro = { vezes: 0, desde: agora };
  }
  return globalCadastro.limiteCadastro;
}

export function cadastroBloqueado() {
  return baldeCadastro().vezes >= LIMITE_CADASTRO;
}

export function anotarCadastro() {
  baldeCadastro().vezes += 1;
}

export function limparFalhaLogin(email: string) {
  emails().delete(email);
}
