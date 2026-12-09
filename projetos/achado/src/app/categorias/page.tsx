import type { Metadata } from "next";
import { categorias } from "@/lib/catalogo";
import { DIFICULDADES, TEMAS, type Tema } from "@/data/tipos";
import { NaipeTema, Pintas } from "@/components/CartaCategoria";

export const metadata: Metadata = { title: "Categorias — Achado" };

export default function Categorias() {
  const todas = categorias();
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <h1 className="font-display text-5xl font-semibold tracking-tight">Categorias</h1>
      <p className="mt-2 max-w-2xl text-suave">
        {todas.length} categorias em cinco temas, com {todas.reduce((s, c) => s + c.respostas.length, 0).toLocaleString("pt-PT")} respostas aceites ao todo. Cada uma tem uma lista fechada de respostas: é isso que garante que só conta o que pertence mesmo à categoria.
      </p>
      {(Object.keys(TEMAS) as Tema[]).map((t) => (
        <section key={t} id={t} className="mt-12 scroll-mt-20">
          <h2 className="flex items-center gap-3 font-display text-3xl font-semibold">
            <NaipeTema tema={t} tamanho={28} /> {TEMAS[t].nome}
          </h2>
          <p className="text-sm text-suave">{TEMAS[t].descricao}</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {todas
              .filter((c) => c.tema === t)
              .sort((a, b) => a.dificuldade - b.dificuldade || a.nome.localeCompare(b.nome, "pt"))
              .map((c) => (
                <li key={c.id} className="rounded-xl bg-papel p-4 ring-1 ring-linha">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold leading-snug">{c.nome}</h3>
                    <span className="flex items-center gap-1.5 whitespace-nowrap text-xs text-suave">
                      <Pintas n={c.dificuldade} /> {DIFICULDADES[c.dificuldade]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-suave">{c.regra}</p>
                  <p className="mt-2 text-xs text-azul">{c.respostas.length} respostas aceites</p>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
