"use client";
import { useMemo } from "react";
import type { Nivel } from "@/data/tipos";
import type { ResultadoRonda } from "@/lib/tipos-jogo";
import { categoria as obterCategoria } from "@/lib/catalogo";
import { NIVEIS } from "@/lib/raridade";
import { hash, mulberry32, baralhar } from "@/lib/aleatorio";
import { Azulejo } from "./Azulejo";

/** Algumas respostas que ficaram por dar — sempre as mesmas para a mesma ronda. */
export function Escaparam({ ronda }: { ronda: ResultadoRonda }) {
  const lista = useMemo(() => {
    const cat = obterCategoria(ronda.categoriaId);
    if (!cat) return [];
    const dadas = new Set(ronda.respostas.map((r) => r.chave));
    const rnd = mulberry32(hash(ronda.categoriaId + ronda.respostas.length));
    const porNivel = (n: Nivel, q: number) => baralhar(cat.respostas.filter((r) => r.nivelEstimado === n && !dadas.has(r.chave)), rnd).slice(0, q);
    return [...porNivel(1, 2), ...porNivel(3, 2), ...porNivel(5, 1), ...porNivel(4, 1)].slice(0, 6);
  }, [ronda]);
  if (!lista.length) return null;
  return (
    <div className="mt-3">
      <p className="text-xs uppercase tracking-[0.16em] text-suave">Também valiam</p>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {lista.map((r) => (
          <li key={r.chave} className="inline-flex items-center gap-1.5 rounded-full bg-papel px-2.5 py-1 text-sm ring-1 ring-linha">
            <Azulejo nivel={r.nivelEstimado} tamanho={14} /> {r.nome}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ResumoRonda({ ronda, porRonda, mostrarEscaparam = true }: { ronda: ResultadoRonda; porRonda?: number; mostrarEscaparam?: boolean }) {
  const vazias = porRonda ? Math.max(0, porRonda - ronda.respostas.length) : 0;
  return (
    <div className="rounded-2xl border border-linha bg-papel p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-semibold leading-snug">{ronda.categoriaNome}</h3>
        <span className="font-display text-xl font-semibold tabular-nums text-azul">{ronda.pontos}</span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {ronda.respostas.map((r) => (
          <li key={r.chave} className="flex items-center gap-2.5 text-sm">
            <Azulejo nivel={r.nivel} tamanho={22} />
            <span className="flex-1">
              <strong className="font-semibold">{r.nome}</strong>{" "}
              <span className="text-suave">
                · {NIVEIS[r.nivel].nome}
                {r.corrigida ? ` (escreveste «${r.escrito}»)` : ""}
              </span>
            </span>
            <span className="tabular-nums text-suave">+{r.pontos}</span>
          </li>
        ))}
        {Array.from({ length: vazias }, (_, i) => (
          <li key={i} className="flex items-center gap-2.5 text-sm text-suave">
            <Azulejo nivel={0} tamanho={22} /> sem resposta
          </li>
        ))}
        {ronda.invalidas.length > 0 && (
          <li className="pt-1 text-xs text-suave">
            Não contaram: {ronda.invalidas.slice(0, 6).map((x) => `«${x}»`).join(", ")}
            {ronda.invalidas.length > 6 ? "…" : ""}
          </li>
        )}
      </ul>
      {mostrarEscaparam && <Escaparam ronda={ronda} />}
    </div>
  );
}
