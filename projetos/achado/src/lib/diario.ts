// Daily Dive: desafio diário determinístico — igual para todos no mesmo dia,
// sem precisar de servidor. Cada dia tem 5 categorias, uma de cada tema.
// Dentro de cada tema percorre-se uma ordem baralhada por «ciclos», o que garante
// que nenhuma categoria se repete antes de todas as do tema terem saído.
import type { Categoria, Tema } from "@/data/tipos";
import { categorias } from "./catalogo";
import { baralhar, hash, mulberry32 } from "./aleatorio";
import { diferencaDias, hojeLisboa, somarDias } from "./datas";

export const LANCAMENTO = "2026-12-01"; // Daily Dive n.º 1
export const DIVE = { categorias: 5, respostas: 3, segundos: 45, penalizacao: 3 } as const;
const ORDEM_TEMAS: Tema[] = ["portugal", "quotidiano", "cultura", "natureza", "azulejo"];

export function numeroDoDia(data: string): number {
  return diferencaDias(LANCAMENTO, data) + 1;
}

export function dataDoNumero(n: number): string {
  return somarDias(LANCAMENTO, n - 1);
}

function ordemDoCiclo(lista: Categoria[], tema: Tema, ciclo: number): Categoria[] {
  const ordem = baralhar(lista, mulberry32(hash(`achado:${tema}:${ciclo}`)));
  if (ciclo > 0 && lista.length > 1) {
    // evita que a última categoria de um ciclo volte a sair logo no dia seguinte
    const anterior = baralhar(lista, mulberry32(hash(`achado:${tema}:${ciclo - 1}`)));
    if (ordem[0] === anterior[anterior.length - 1]) [ordem[0], ordem[1]] = [ordem[1], ordem[0]];
  }
  return ordem;
}

function escolher(tema: Tema, indiceDia: number): Categoria {
  const lista = categorias()
    .filter((c) => c.tema === tema)
    .sort((a, b) => a.id.localeCompare(b.id));
  const ciclo = Math.floor(indiceDia / lista.length);
  const pos = indiceDia % lista.length;
  return ordemDoCiclo(lista, tema, ciclo)[pos];
}

export interface DesafioDiario {
  data: string;
  numero: number;
  categorias: Categoria[];
}

export function desafioDoDia(data = hojeLisboa()): DesafioDiario {
  const numero = numeroDoDia(data);
  const i = Math.max(0, numero - 1);
  // desloca o tema de cada dia para variar a ordem da sessão
  const escolhidas = ORDEM_TEMAS.map((t, j) => escolher(t, i + j * 3));
  // ordem de jogo: da mais fácil para a mais difícil (empate desfeito pela semente)
  const rnd = mulberry32(hash("ordem:" + data));
  const ordenadas = escolhidas
    .map((c) => ({ c, r: rnd() }))
    .sort((a, b) => a.c.dificuldade - b.c.dificuldade || a.r - b.r)
    .map((x) => x.c);
  return { data, numero, categorias: ordenadas };
}
