// Modelo de dados das categorias e respostas.
//
// Cada categoria tem uma lista FECHADA de respostas aceites. A validação nunca usa
// um dicionário geral: só conta o que está na lista da categoria (ou nas suas variantes).
//
// Formato compacto de autoria (ficheiros em ./categorias):
//   respostas: [nível1, nível2, nível3, nível4, nível5]
//   cada nível é uma string com respostas separadas por ";"
//   variantes/sinónimos aceites a seguir ao nome, separados por "="
//     ex.: "Vila Nova de Gaia=Gaia"
// O nível é a ESTIMATIVA INICIAL de frequência (não são dados reais de jogadores).

export type Tema =
  | "portugal"
  | "azulejo"
  | "cultura"
  | "quotidiano"
  | "natureza";

/** 1 = fácil, 2 = média, 3 = difícil */
export type Dificuldade = 1 | 2 | 3;

/** Nível de raridade (1 = Comum … 5 = Extraordinária) */
export type Nivel = 1 | 2 | 3 | 4 | 5;

export interface CategoriaFonte {
  id: string;
  nome: string;
  tema: Tema;
  dificuldade: Dificuldade;
  /** Regra curta mostrada ao jogador: o que conta e o que não conta. */
  regra: string;
  /** Exemplo mostrado nas regras (opcional). */
  exemplo?: string;
  /** Prefixos (já normalizados) a ignorar na resposta, ex.: "fabrica de". */
  ignorar?: string[];
  respostas: [string, string, string, string, string];
}

export interface Resposta {
  /** Grafia correta, usada na apresentação. */
  nome: string;
  /** Chave normalizada da grafia principal (identificador estável). */
  chave: string;
  /** Todas as chaves aceites (grafia principal + variantes + sinónimos). */
  chaves: string[];
  /** Nível estimado à partida. */
  nivelEstimado: Nivel;
}

export interface Categoria extends Omit<CategoriaFonte, "respostas"> {
  respostas: Resposta[];
}

export const TEMAS: Record<Tema, { nome: string; descricao: string }> = {
  portugal: { nome: "Portugal", descricao: "Terra, gente, mesa e história" },
  azulejo: { nome: "Azulejo & Museu", descricao: "O universo do Museu Nacional do Azulejo" },
  cultura: { nome: "Cultura geral", descricao: "Livros, arte, ciência e cinema" },
  quotidiano: { nome: "Coisas do dia a dia", descricao: "O que se encontra por aí" },
  natureza: { nome: "Natureza", descricao: "Bichos, plantas e paisagens" },
};

export const DIFICULDADES: Record<Dificuldade, string> = {
  1: "Fácil",
  2: "Média",
  3: "Difícil",
};
