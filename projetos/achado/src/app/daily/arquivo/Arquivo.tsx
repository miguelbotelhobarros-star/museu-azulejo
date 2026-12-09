"use client";
import { useEffect, useState } from "react";
import { desafioDoDia, LANCAMENTO } from "@/lib/diario";
import { dataPorExtenso, diferencaDias, hojeLisboa, somarDias } from "@/lib/datas";
import { resultadosDiarios } from "@/lib/armazenamento";
import type { ResultadoDiario } from "@/lib/tipos-jogo";
import { NaipeTema } from "@/components/CartaCategoria";
import { TEMAS } from "@/data/tipos";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function Arquivo() {
  const [dias, setDias] = useState<string[]>([]);
  const [meus, setMeus] = useState<Record<string, ResultadoDiario>>({});
  useEffect(() => {
    const hoje = hojeLisboa();
    const n = diferencaDias(LANCAMENTO, hoje);
    setDias(Array.from({ length: n + 1 }, (_, i) => somarDias(hoje, -i)));
    setMeus(resultadosDiarios());
  }, []);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <h1 className="font-display text-5xl font-semibold tracking-tight">Arquivo</h1>
      <p className="mt-2 max-w-xl text-suave">
        Todos os Daily Dive desde o primeiro. Podes jogar os que perdeste (uma vez cada), mas só o desafio do próprio dia conta para a sequência.
      </p>
      <ul className="mt-8 space-y-3">
        {dias.map((d, i) => {
          const des = desafioDoDia(d);
          const r = meus[d];
          return (
            <li key={d} className="animate-subir" style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}>
              <a href={`${BASE}/daily/?dia=${d}`} className="foco group flex flex-col gap-3 rounded-2xl bg-papel p-4 ring-1 ring-linha transition hover:ring-azul sm:flex-row sm:items-center">
                <div className="sm:w-40">
                  <p className="font-display text-2xl font-semibold">n.º {des.numero}</p>
                  <p className="text-xs text-suave">{i === 0 ? "Hoje" : dataPorExtenso(d)}</p>
                </div>
                <ul className="flex-1 space-y-0.5 text-sm">
                  {des.categorias.map((c) => (
                    <li key={c.id} className="flex items-center gap-2">
                      <NaipeTema tema={c.tema} tamanho={13} /> {r ? c.nome : <span className="text-suave">{TEMAS[c.tema].nome} · por revelar</span>}
                    </li>
                  ))}
                </ul>
                <div className="text-right">
                  {r ? (
                    <>
                      <p className="font-display text-2xl font-semibold text-azul">{r.pontos}</p>
                      <p className="text-xs text-suave">{r.noDia ? "jogado no dia" : "jogado no arquivo"}</p>
                    </>
                  ) : (
                    <span className="inline-block rounded-full bg-azul px-4 py-1.5 text-sm font-semibold text-papel group-hover:-translate-y-0.5 transition">Jogar</span>
                  )}
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
