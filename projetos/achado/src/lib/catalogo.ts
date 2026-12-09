// Constrói o catálogo de categorias a partir dos ficheiros de autoria.
import type { Categoria, CategoriaFonte, Nivel, Resposta } from "@/data/tipos";
import { portugal } from "@/data/categorias/portugal";
import { azulejo } from "@/data/categorias/azulejo";
import { cultura } from "@/data/categorias/cultura";
import { quotidiano } from "@/data/categorias/quotidiano";
import { natureza } from "@/data/categorias/natureza";
import { chave } from "./normalizar";

export const FONTES: CategoriaFonte[] = [...portugal, ...azulejo, ...cultura, ...quotidiano, ...natureza];

export interface Conflito {
  categoria: string;
  chave: string;
  primeira: string;
  segunda: string;
}

/** Converte uma categoria de autoria no formato usado pelo jogo. */
export function construirCategoria(f: CategoriaFonte, conflitos?: Conflito[]): Categoria {
  const vistas = new Map<string, string>();
  const respostas: Resposta[] = [];
  f.respostas.forEach((linha, i) => {
    const nivel = (i + 1) as Nivel;
    for (const item of linha.split(";").map((s) => s.trim()).filter(Boolean)) {
      const [nome, ...variantes] = item.split("=").map((s) => s.trim());
      const chaves: string[] = [];
      for (const forma of [nome, ...variantes]) {
        const k = chave(forma, f.ignorar);
        if (!k) continue;
        const ja = vistas.get(k);
        if (ja && ja !== nome) {
          conflitos?.push({ categoria: f.id, chave: k, primeira: ja, segunda: nome });
          continue;
        }
        if (ja === nome) continue;
        vistas.set(k, nome);
        chaves.push(k);
      }
      if (!chaves.length) continue; // repetida: fica a primeira ocorrência (nível mais comum)
      respostas.push({ nome, chave: chaves[0], chaves, nivelEstimado: nivel });
    }
  });
  const { respostas: _r, ...resto } = f;
  return { ...resto, respostas };
}

let cache: Categoria[] | null = null;
export function categorias(): Categoria[] {
  if (!cache) cache = FONTES.map((f) => construirCategoria(f));
  return cache;
}

export function categoria(id: string): Categoria | undefined {
  return categorias().find((c) => c.id === id);
}
