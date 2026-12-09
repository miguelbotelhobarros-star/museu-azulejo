// Sistema de raridade e pontuação.
//
// A raridade de uma resposta é a PARTILHA DE JOGADORES que a dão nessa categoria:
//   p = jogadores distintos que deram a resposta / jogadores distintos que jogaram a categoria
// Calcula-se por categoria (a mesma palavra pode ser comum numa e rara noutra).
//
// À partida não há dados reais: cada resposta tem um nível ESTIMADO (1–5) que se
// converte numa partilha inicial (p0). Quando houver dados, usa-se suavização
// bayesiana — a estimativa conta como ALFA jogadores «virtuais»:
//   p = (k + ALFA · p0) / (n + ALFA)
// Assim, poucos jogadores não alteram drasticamente a pontuação e, com muitos,
// os dados reais dominam.

import type { Nivel } from "@/data/tipos";

export const ALFA = 1000;
/** Abaixo disto, a raridade é apresentada como estimativa (sem percentagens). */
export const MIN_JOGADORES_CONFIANCA = 300;

export const NIVEIS: Record<Nivel, { nome: string; curto: string; min: number; max: number; p0: number; emoji: string }> = {
  1: { nome: "Comum", curto: "Comum", min: 0.15, max: 1, p0: 0.3, emoji: "⬜" },
  2: { nome: "Pouco comum", curto: "Pouco comum", min: 0.06, max: 0.15, p0: 0.1, emoji: "🟦" },
  3: { nome: "Rara", curto: "Rara", min: 0.02, max: 0.06, p0: 0.035, emoji: "🟪" },
  4: { nome: "Muito rara", curto: "Muito rara", min: 0.006, max: 0.02, p0: 0.012, emoji: "🟧" },
  5: { nome: "Extraordinária", curto: "Extraordinária", min: 0, max: 0.006, p0: 0.004, emoji: "🟨" },
};

export const PONTOS_MIN = 10;
export const PONTOS_MAX = 100;
const P_TETO = 0.5; // a partir daqui, pontuação mínima
const P_CHAO = 0.002; // a partir daqui, pontuação máxima

/** Pontos de uma resposta válida a partir da sua partilha p (escala logarítmica, 10–100). */
export function pontosDePartilha(p: number): number {
  const q = Math.min(Math.max(p, P_CHAO), P_TETO);
  const t = Math.log(P_TETO / q) / Math.log(P_TETO / P_CHAO);
  return Math.round(PONTOS_MIN + t * (PONTOS_MAX - PONTOS_MIN));
}

export function nivelDePartilha(p: number): Nivel {
  if (p >= NIVEIS[1].min) return 1;
  if (p >= NIVEIS[2].min) return 2;
  if (p >= NIVEIS[3].min) return 3;
  if (p >= NIVEIS[4].min) return 4;
  return 5;
}

export interface EstatisticaResposta {
  /** jogadores distintos que deram a resposta */
  k: number;
  /** jogadores distintos que jogaram a categoria (em partidas concluídas) */
  n: number;
}

export function partilhaSuavizada(nivelEstimado: Nivel, est?: EstatisticaResposta): number {
  const p0 = NIVEIS[nivelEstimado].p0;
  if (!est || est.n <= 0) return p0;
  return (est.k + ALFA * p0) / (est.n + ALFA);
}

export interface Avaliacao {
  partilha: number;
  nivel: Nivel;
  pontos: number;
  /** true enquanto não houver dados suficientes para mostrar percentagens */
  estimativa: boolean;
}

/**
 * Fonte de raridade. Na Fase 1 só existem estimativas; na Fase 2 a fonte remota
 * fornece uma «fotografia» (versão fixa) das estatísticas por categoria.
 */
export interface FonteRaridade {
  versao: string;
  estatistica(categoriaId: string, chave: string): { resp?: EstatisticaResposta; jogadoresCategoria: number };
}

export const ESTIMATIVAS_V1: FonteRaridade = {
  versao: "estimativas-v1",
  estatistica: () => ({ jogadoresCategoria: 0 }),
};

export function avaliar(fonte: FonteRaridade, categoriaId: string, chave: string, nivelEstimado: Nivel): Avaliacao {
  const { resp, jogadoresCategoria } = fonte.estatistica(categoriaId, chave);
  const est = resp ?? (jogadoresCategoria > 0 ? { k: 0, n: jogadoresCategoria } : undefined);
  const partilha = partilhaSuavizada(nivelEstimado, est);
  return {
    partilha,
    nivel: nivelDePartilha(partilha),
    pontos: pontosDePartilha(partilha),
    estimativa: jogadoresCategoria < MIN_JOGADORES_CONFIANCA,
  };
}
