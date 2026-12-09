// Validação de respostas: só conta o que está na lista fechada da categoria.
import type { Categoria, Resposta } from "@/data/tipos";
import { categorias } from "./catalogo";
import { chave as chaveDe, distancia, variantesNumero } from "./normalizar";

interface Indice {
  porChave: Map<string, Resposta>;
  chaves: string[];
}
const indices = new Map<string, Indice>();

function indice(cat: Categoria): Indice {
  let i = indices.get(cat.id);
  if (!i) {
    const porChave = new Map<string, Resposta>();
    for (const r of cat.respostas) for (const k of r.chaves) porChave.set(k, r);
    i = { porChave, chaves: [...porChave.keys()] };
    indices.set(cat.id, i);
  }
  return i;
}

export type Veredicto =
  | { tipo: "valida"; resposta: Resposta; corrigida: boolean }
  | { tipo: "repetida"; resposta: Resposta }
  | { tipo: "invalida"; outraCategoria?: string }
  | { tipo: "vazia" };

function procurar(cat: Categoria, texto: string): { resposta: Resposta; corrigida: boolean } | null {
  const { porChave, chaves } = indice(cat);
  const k = chaveDe(texto, cat.ignorar);
  if (!k) return null;
  const exata = porChave.get(k);
  if (exata) return { resposta: exata, corrigida: false };
  for (const v of variantesNumero(k)) {
    const r = porChave.get(v);
    if (r) return { resposta: r, corrigida: false };
  }
  // Tolerância a gralhas: 1 erro a partir de 6 letras, 2 a partir de 10.
  const limite = k.length >= 10 ? 2 : k.length >= 6 ? 1 : 0;
  if (!limite) return null;
  let melhor: Resposta | null = null;
  let melhorD = limite + 1;
  let empate = false;
  for (const c of chaves) {
    if (Math.abs(c.length - k.length) > limite) continue;
    const d = distancia(k, c, limite);
    if (d < melhorD) {
      melhorD = d;
      melhor = porChave.get(c)!;
      empate = false;
    } else if (d === melhorD && melhor && porChave.get(c) !== melhor) empate = true;
  }
  if (melhor && melhorD <= limite && !empate) return { resposta: melhor, corrigida: true };
  return null;
}

/** Procura se a resposta pertence a outra categoria (só para dar uma pista simpática). */
function outraCategoria(cat: Categoria, texto: string): string | undefined {
  for (const c of categorias()) {
    if (c.id === cat.id) continue;
    const k = chaveDe(texto, c.ignorar);
    if (k.length >= 3 && indice(c).porChave.has(k)) return c.nome;
  }
  return undefined;
}

export function validar(cat: Categoria, texto: string, jaDadas: Set<string>): Veredicto {
  if (!texto.trim()) return { tipo: "vazia" };
  const r = procurar(cat, texto);
  if (!r) return { tipo: "invalida", outraCategoria: outraCategoria(cat, texto) };
  if (jaDadas.has(r.resposta.chave)) return { tipo: "repetida", resposta: r.resposta };
  return { tipo: "valida", ...r };
}
