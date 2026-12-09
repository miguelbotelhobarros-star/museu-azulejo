import type { Nivel } from "@/data/tipos";

/** Uma resposta aceite, com a pontuação FIXADA no momento em que foi dada. */
export interface RespostaDada {
  nome: string;
  chave: string;
  nivel: Nivel;
  pontos: number;
  estimativa: boolean;
  corrigida: boolean;
  escrito: string;
}

export interface ResultadoRonda {
  categoriaId: string;
  categoriaNome: string;
  respostas: RespostaDada[];
  invalidas: string[];
  pontos: number;
  segundosUsados: number;
}

export interface ResultadoDiario {
  data: string;
  numero: number;
  pontos: number;
  rondas: ResultadoRonda[];
  versaoRaridade: string;
  concluidoEm: string;
  /** jogado no próprio dia (conta para a sequência) ou mais tarde, a partir do arquivo */
  noDia: boolean;
}

export interface JogadorPartida {
  nome: string;
  rondas: ResultadoRonda[];
  pontos: number;
}

export interface PartidaLivre {
  id: string;
  data: string;
  jogadores: JogadorPartida[];
  categorias: string[];
  versaoRaridade: string;
}

export interface ResultadoAmigo {
  nome: string;
  data: string;
  pontos: number;
  grelha: string;
  recebidoEm: string;
}
