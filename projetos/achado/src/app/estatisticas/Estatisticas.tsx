"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Nivel } from "@/data/tipos";
import { partidas, resultadosAmigos, resultadosDiarios, sequencia } from "@/lib/armazenamento";
import type { PartidaLivre, ResultadoAmigo, ResultadoDiario, RespostaDada } from "@/lib/tipos-jogo";
import { NIVEIS } from "@/lib/raridade";
import { dataCurta } from "@/lib/datas";
import { Azulejo } from "@/components/Azulejo";

export function Estatisticas() {
  const [diarios, setDiarios] = useState<ResultadoDiario[]>([]);
  const [livres, setLivres] = useState<PartidaLivre[]>([]);
  const [amigos, setAmigos] = useState<ResultadoAmigo[]>([]);
  const [seq, setSeq] = useState({ atual: 0, melhor: 0 });
  useEffect(() => {
    setDiarios(Object.values(resultadosDiarios()).sort((a, b) => a.data.localeCompare(b.data)));
    setLivres(partidas());
    setAmigos(resultadosAmigos());
    setSeq(sequencia());
  }, []);

  const respostas: RespostaDada[] = [
    ...diarios.flatMap((d) => d.rondas.flatMap((r) => r.respostas)),
    ...livres.flatMap((p) => (p.jogadores.length === 1 ? p.jogadores[0].rondas.flatMap((r) => r.respostas) : [])),
  ];
  const porNivel = ([1, 2, 3, 4, 5] as Nivel[]).map((n) => ({ n, q: respostas.filter((r) => r.nivel === n).length }));
  const maxNivel = Math.max(1, ...porNivel.map((x) => x.q));
  const melhores = [...respostas].sort((a, b) => b.pontos - a.pontos).filter((r, i, l) => l.findIndex((x) => x.chave === r.chave) === i).slice(0, 10);
  const recorde = diarios.reduce((m, d) => Math.max(m, d.pontos), 0);
  const media = diarios.length ? Math.round(diarios.reduce((s, d) => s + d.pontos, 0) / diarios.length) : 0;
  const ultimos = diarios.slice(-14);
  const maxDia = Math.max(1, ...ultimos.map((d) => d.pontos));

  if (!diarios.length && !livres.length)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-5xl font-semibold">Estatísticas</h1>
        <p className="mt-4 text-suave">Ainda não jogaste neste dispositivo. As tuas estatísticas aparecem aqui depois do primeiro jogo.</p>
        <Link href="/daily/" className="foco mt-8 inline-block rounded-xl bg-azul px-8 py-3.5 font-semibold text-papel">
          Jogar o Daily Dive
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <h1 className="font-display text-5xl font-semibold tracking-tight">Estatísticas</h1>
      <p className="mt-2 text-sm text-suave">Guardadas só neste dispositivo. Contas de utilizador e histórico sincronizado chegam numa fase seguinte.</p>

      <div className="mt-8 grid gap-3 sm:grid-cols-4">
        {[
          ["Sequência atual", seq.atual],
          ["Melhor sequência", seq.melhor],
          ["Recorde diário", recorde],
          ["Média diária", media],
        ].map(([t, v]) => (
          <div key={t} className="rounded-2xl bg-papel p-5 ring-1 ring-linha">
            <p className="text-xs uppercase tracking-wider text-suave">{t}</p>
            <p className="mt-1 font-display text-4xl font-semibold">{v}</p>
          </div>
        ))}
      </div>

      {ultimos.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-semibold">Daily Dive, dia a dia</h2>
          <div className="mt-4 flex h-44 items-end gap-1.5 rounded-2xl bg-papel p-4 ring-1 ring-linha">
            {ultimos.map((d) => (
              <div key={d.data} className="flex flex-1 flex-col items-center gap-1" title={`n.º ${d.numero}: ${d.pontos} pontos`}>
                <span className="text-[10px] tabular-nums text-suave">{d.pontos}</span>
                <div className={`w-full rounded-t ${d.noDia ? "bg-azul" : "bg-azul/40"}`} style={{ height: `${Math.max(4, (d.pontos / maxDia) * 100)}%` }} />
                <span className="text-[10px] text-suave">{dataCurta(d.data)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">As tuas raridades</h2>
          <ul className="mt-4 space-y-2">
            {porNivel.map(({ n, q }) => (
              <li key={n} className="flex items-center gap-3 text-sm">
                <Azulejo nivel={n} tamanho={24} />
                <span className="w-28">{NIVEIS[n].nome}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-linha">
                  <span className="block h-full rounded-full bg-azul" style={{ width: `${(q / maxNivel) * 100}%` }} />
                </span>
                <span className="w-8 text-right tabular-nums">{q}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold">Os teus melhores achados</h2>
          <ol className="mt-4 space-y-1.5">
            {melhores.map((r) => (
              <li key={r.chave} className="flex items-center gap-2 text-sm">
                <Azulejo nivel={r.nivel} tamanho={20} />
                <span className="flex-1 font-medium">{r.nome}</span>
                <span className="tabular-nums text-azul">+{r.pontos}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {amigos.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-semibold">Resultados de amigos recebidos</h2>
          <ul className="mt-3 divide-y divide-linha rounded-2xl bg-papel ring-1 ring-linha">
            {amigos.slice(0, 20).map((a) => (
              <li key={a.nome + a.data} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <span className="w-20 text-suave">{dataCurta(a.data)}</span>
                <span className="flex-1 font-medium">{a.nome}</span>
                <span className="font-display text-lg tabular-nums">{a.pontos}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {livres.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-semibold">Partidas no modo livre</h2>
          <ul className="mt-3 divide-y divide-linha rounded-2xl bg-papel ring-1 ring-linha">
            {livres.slice(0, 15).map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <span className="w-20 text-suave">{dataCurta(p.data.slice(0, 10))}</span>
                <span className="flex-1">
                  {p.jogadores.map((j) => `${j.nome} ${j.pontos}`).join(" · ")}
                </span>
                <span className="text-suave">{p.categorias.length} cat.</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
