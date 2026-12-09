// Armazenamento local (Fase 1). Tudo fica no navegador do jogador.
// A Fase 2 acrescenta envio anónimo para o servidor (ver servicos/registo.ts).
import type { PartidaLivre, ResultadoAmigo, ResultadoDiario } from "./tipos-jogo";
import { diferencaDias, hojeLisboa } from "./datas";

const P = "achado:";

function ler<T>(k: string, defeito: T): T {
  if (typeof window === "undefined") return defeito;
  try {
    const v = window.localStorage.getItem(P + k);
    return v ? (JSON.parse(v) as T) : defeito;
  } catch {
    return defeito;
  }
}
function escrever(k: string, v: unknown) {
  try {
    window.localStorage.setItem(P + k, JSON.stringify(v));
    window.dispatchEvent(new Event("achado:dados"));
  } catch {
    /* armazenamento cheio ou bloqueado: o jogo continua sem guardar */
  }
}

export interface Perfil {
  id: string;
  nome: string;
}

export function perfil(): Perfil {
  let p = ler<Perfil | null>("perfil", null);
  if (!p) {
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random()).slice(2);
    p = { id, nome: "" };
    escrever("perfil", p);
  }
  return p;
}
export function guardarNome(nome: string) {
  escrever("perfil", { ...perfil(), nome: nome.trim().slice(0, 24) });
}

// ——— Daily Dive ———
export function resultadosDiarios(): Record<string, ResultadoDiario> {
  return ler("diario", {});
}
export function resultadoDiario(data: string): ResultadoDiario | undefined {
  return resultadosDiarios()[data];
}
export function guardarDiario(r: ResultadoDiario) {
  const todos = resultadosDiarios();
  if (todos[r.data]) return; // uma vez por dia: o primeiro resultado fica fixo
  todos[r.data] = r;
  escrever("diario", todos);
}

/** Desafio em curso (para não se perder ao recarregar a página nem permitir recomeçar). */
export interface DiarioEmCurso {
  ronda: number;
  rondas: ResultadoDiario["rondas"];
  parcial?: ResultadoDiario["rondas"][number];
}
export function diarioEmCurso(data: string): DiarioEmCurso | null {
  return ler(`diario-em-curso:${data}`, null);
}
export function guardarDiarioEmCurso(data: string, v: DiarioEmCurso | null) {
  if (v === null) {
    try {
      window.localStorage.removeItem(P + `diario-em-curso:${data}`);
    } catch {}
    return;
  }
  escrever(`diario-em-curso:${data}`, v);
}

export function sequencia(hoje = hojeLisboa()): { atual: number; melhor: number } {
  const dias = Object.values(resultadosDiarios())
    .filter((r) => r.noDia)
    .map((r) => r.data)
    .sort();
  let melhor = 0;
  let corrida = 0;
  let anterior: string | null = null;
  for (const d of dias) {
    corrida = anterior && diferencaDias(anterior, d) === 1 ? corrida + 1 : 1;
    melhor = Math.max(melhor, corrida);
    anterior = d;
  }
  const ultimo = dias[dias.length - 1];
  const atual = ultimo && diferencaDias(ultimo, hoje) <= 1 ? corrida : 0;
  return { atual, melhor };
}

// ——— Modo livre ———
export function partidas(): PartidaLivre[] {
  return ler("partidas", []);
}
export function guardarPartida(p: PartidaLivre) {
  escrever("partidas", [p, ...partidas()].slice(0, 60));
}

// ——— Amigos ———
export function resultadosAmigos(): ResultadoAmigo[] {
  return ler("amigos", []);
}
export function guardarAmigo(r: ResultadoAmigo) {
  const lista = resultadosAmigos().filter((x) => !(x.nome === r.nome && x.data === r.data));
  escrever("amigos", [r, ...lista].slice(0, 300));
}
export function apagarAmigo(nome: string, data: string) {
  escrever("amigos", resultadosAmigos().filter((x) => !(x.nome === nome && x.data === data)));
}
