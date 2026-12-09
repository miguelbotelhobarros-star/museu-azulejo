"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { desafioDoDia, DIVE } from "@/lib/diario";
import { hojeLisboa } from "@/lib/datas";
import { resultadoDiario, resultadosDiarios, sequencia } from "@/lib/armazenamento";
import type { ResultadoDiario } from "@/lib/tipos-jogo";
import { categorias } from "@/lib/catalogo";
import { NIVEIS, pontosDePartilha } from "@/lib/raridade";
import { TEMAS, type Nivel, type Tema } from "@/data/tipos";
import { Azulejo } from "@/components/Azulejo";
import { NaipeTema } from "@/components/CartaCategoria";
import { Simbolo } from "@/components/Marca";

const EXEMPLO: { nome: string; nivel: Nivel }[] = [
  { nome: "Lisboa", nivel: 1 },
  { nome: "Tomar", nivel: 2 },
  { nome: "Mértola", nivel: 3 },
  { nome: "Vila Flor", nivel: 4 },
  { nome: "Barrancos", nivel: 5 },
];

export function Inicio() {
  const [hoje, setHoje] = useState<string | null>(null);
  const [feito, setFeito] = useState<ResultadoDiario | undefined>();
  const [seq, setSeq] = useState({ atual: 0, melhor: 0 });
  const [jogados, setJogados] = useState(0);
  useEffect(() => {
    const h = hojeLisboa();
    setHoje(h);
    setFeito(resultadoDiario(h));
    setSeq(sequencia());
    setJogados(Object.keys(resultadosDiarios()).length);
  }, []);
  const desafio = hoje ? desafioDoDia(hoje) : null;
  const total = categorias().length;
  const respostas = categorias().reduce((s, c) => s + c.respostas.length, 0);

  return (
    <div>
      {/* herói */}
      <section className="padrao-azulejo border-b border-linha">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:py-20 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-azul">O jogo das palavras raras</p>
            <h1 className="mt-3 font-display text-6xl font-semibold leading-[0.95] tracking-tight sm:text-7xl" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
              Diz o que <em className="text-azul">ninguém</em> se lembra.
            </h1>
            <p className="mt-5 max-w-md text-lg text-suave text-pretty">
              Recebes uma categoria. Respondes depressa. Uma resposta óbvia vale pouco — um verdadeiro <strong className="text-tinta">achado</strong> vale muito.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/daily/" className="foco group inline-flex items-center gap-3 rounded-2xl bg-azul px-6 py-4 text-lg font-semibold text-papel shadow-[4px_4px_0_#13202a] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none">
                <Simbolo tamanho={28} className="transition group-hover:rotate-12" />
                {feito ? "Ver o meu Daily Dive" : "Jogar o Daily Dive"}
              </Link>
              <Link href="/jogar/" className="foco inline-flex items-center rounded-2xl bg-papel px-6 py-4 text-lg font-semibold ring-2 ring-tinta transition hover:-translate-y-0.5">
                Modo livre
              </Link>
            </div>
          </div>

          {/* exemplo de raridade */}
          <div className="rounded-3xl border border-linha bg-papel p-5 shadow-[0_20px_50px_-30px_rgba(19,32,42,.5)] sm:p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-suave">Exemplo · Cidades e vilas portuguesas</p>
            <ul className="mt-4 space-y-2.5">
              {EXEMPLO.map((e, i) => (
                <li key={e.nome} className="flex animate-virar items-center gap-3" style={{ animationDelay: `${300 + i * 180}ms` }}>
                  <Azulejo nivel={e.nivel} tamanho={36} className={e.nivel === 5 ? "animate-brilho" : ""} />
                  <span className="flex-1">
                    <span className="block font-semibold">{e.nome}</span>
                    <span className="text-xs text-suave">{NIVEIS[e.nivel].nome}</span>
                  </span>
                  <span className="font-display text-xl font-semibold tabular-nums text-azul">+{pontosDePartilha(NIVEIS[e.nivel].p0)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Daily Dive em destaque */}
      <section className="mx-auto max-w-5xl px-4 pt-12">
        <div className="relative overflow-hidden rounded-3xl bg-azul p-6 text-papel sm:p-10">
          <div className="calcada-azul absolute inset-x-0 bottom-0 rotate-180 opacity-30 [filter:brightness(3)]" />
          <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.22em] text-papel/80">Todos os dias, o mesmo desafio para todos</p>
              <h2 className="mt-2 font-display text-5xl font-semibold tracking-tight">Daily Dive {desafio ? <span className="text-ocre-claro">n.º {desafio.numero}</span> : null}</h2>
              <p className="mt-3 max-w-lg text-papel/85">
                {DIVE.categorias} categorias, {DIVE.respostas} respostas em cada uma, {DIVE.segundos} segundos. Uma tentativa por dia. Partilha a tua grelha e compara-te com os amigos.
              </p>
              {desafio && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {desafio.categorias.map((c) => (
                    <li key={c.id} className="inline-flex items-center gap-1.5 rounded-full bg-papel/95 px-3 py-1 text-sm text-tinta">
                      <NaipeTema tema={c.tema} tamanho={14} />
                      {feito ? c.nome : TEMAS[c.tema].nome}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              {feito ? (
                <p className="font-display text-6xl font-semibold leading-none">
                  {feito.pontos}
                  <span className="text-lg font-normal text-papel/80"> pts</span>
                </p>
              ) : null}
              <Link href="/daily/" className="foco rounded-xl bg-papel px-6 py-3 font-semibold text-azul shadow-[4px_4px_0_#13202a] transition hover:-translate-y-0.5">
                {feito ? "Ver resultado e partilhar" : "Mergulhar agora"}
              </Link>
              <Link href="/daily/arquivo/" className="text-sm text-papel/85 underline underline-offset-4">
                Desafios anteriores
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* regras breves */}
      <section className="mx-auto max-w-5xl px-4 pt-14">
        <h2 className="font-display text-3xl font-semibold">Como se joga</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {[
            ["Lê a categoria", "Cada carta traz uma categoria e a regra do que conta. Uma região não é uma cidade; um rio não é uma serra."],
            ["Responde depressa", "Escreve sem medo de acentos ou maiúsculas. Erros de escrita pequenos são perdoados; palavras inventadas não."],
            ["Procura o raro", "Cada resposta vale de 10 a 100 pontos conforme a raridade entre os jogadores: de Comum a Extraordinária."],
          ].map(([t, d], i) => (
            <li key={t} className="rounded-2xl bg-papel p-5 ring-1 ring-linha">
              <span className="font-display text-4xl font-semibold text-azul">{i + 1}</span>
              <h3 className="mt-2 font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-suave">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {([1, 2, 3, 4, 5] as Nivel[]).map((n) => (
            <span key={n} className="inline-flex items-center gap-2">
              <Azulejo nivel={n} tamanho={22} /> {NIVEIS[n].nome}
            </span>
          ))}
          <Link href="/regras/" className="ml-auto text-azul underline underline-offset-4">
            Regras completas
          </Link>
        </div>
      </section>

      {/* estatísticas */}
      <section className="mx-auto max-w-5xl px-4 pt-14">
        <div className="grid gap-4 sm:grid-cols-4">
          <Estat titulo="Sequência atual" valor={seq.atual} nota={`Melhor: ${seq.melhor}`} />
          <Estat titulo="Daily Dives jogados" valor={jogados} nota="neste dispositivo" />
          <Estat titulo="Categorias" valor={total} nota="em 5 temas" />
          <Estat titulo="Respostas aceites" valor={respostas.toLocaleString("pt-PT")} nota="validadas uma a uma" />
        </div>
        <p className="mt-3 text-right text-sm">
          <Link href="/estatisticas/" className="text-azul underline underline-offset-4">
            Ver as minhas estatísticas
          </Link>
        </p>
      </section>

      {/* temas */}
      <section className="mx-auto max-w-5xl px-4 pt-10">
        <h2 className="font-display text-3xl font-semibold">Temas</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-5">
          {(Object.keys(TEMAS) as Tema[]).map((t) => (
            <Link key={t} href={`/categorias/#${t}`} className="foco rounded-2xl bg-papel p-4 ring-1 ring-linha transition hover:-translate-y-1 hover:ring-azul">
              <NaipeTema tema={t} tamanho={26} />
              <p className="mt-3 font-semibold">{TEMAS[t].nome}</p>
              <p className="text-xs text-suave">{TEMAS[t].descricao}</p>
              <p className="mt-2 text-xs text-azul">{categorias().filter((c) => c.tema === t).length} categorias</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Estat({ titulo, valor, nota }: { titulo: string; valor: number | string; nota: string }) {
  return (
    <div className="rounded-2xl bg-papel p-5 ring-1 ring-linha">
      <p className="text-xs uppercase tracking-wider text-suave">{titulo}</p>
      <p className="mt-1 font-display text-4xl font-semibold">{valor}</p>
      <p className="text-xs text-suave">{nota}</p>
    </div>
  );
}
