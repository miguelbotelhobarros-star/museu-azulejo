// A categoria apresentada como uma carta de jogar, com o «naipe» do tema no canto.
import type { Categoria, Tema } from "@/data/tipos";
import { DIFICULDADES, TEMAS } from "@/data/tipos";

export function NaipeTema({ tema, tamanho = 18 }: { tema: Tema; tamanho?: number }) {
  const s = { width: tamanho, height: tamanho };
  const c = "#137cc0";
  switch (tema) {
    case "portugal": // caravela estilizada
      return (
        <svg viewBox="0 0 20 20" style={s} aria-hidden="true"><path d="M3 13h14l-2.5 4h-9z" fill={c} /><path d="M10 2v10M10 3l5 7h-5M10 4l-5 6h5" stroke={c} strokeWidth="1.4" fill="none" strokeLinejoin="round" /></svg>
      );
    case "azulejo": // estrela de padrão
      return (
        <svg viewBox="0 0 20 20" style={s} aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="2" fill={c} /><path d="M10 4l1.6 3.4 3.4-1.4-1.4 3.4L17 10l-3.4 1.6 1.4 3.4-3.4-1.4L10 17l-1.6-3.4L5 15l1.4-3.4L3 10l3.4-1.6L5 5l3.4 1.4z" fill="#fffdf8" /></svg>
      );
    case "cultura": // livro aberto
      return (
        <svg viewBox="0 0 20 20" style={s} aria-hidden="true"><path d="M2 4.5c3-1 5.5-.5 8 1.2 2.5-1.7 5-2.2 8-1.2V16c-3-1-5.5-.5-8 1.2C7.5 15.5 5 15 2 16z" fill={c} /><path d="M10 5.7v11.5" stroke="#fffdf8" strokeWidth="1" /></svg>
      );
    case "quotidiano": // chávena
      return (
        <svg viewBox="0 0 20 20" style={s} aria-hidden="true"><path d="M3 7h11v4a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" fill={c} /><path d="M14 8.5h1.5a2 2 0 0 1 0 4H14" stroke={c} strokeWidth="1.6" fill="none" /><path d="M6 2.5c-.8 1 .8 1.8 0 3M9.5 2.5c-.8 1 .8 1.8 0 3" stroke={c} strokeWidth="1.2" fill="none" /></svg>
      );
    case "natureza": // folha de oliveira
      return (
        <svg viewBox="0 0 20 20" style={s} aria-hidden="true"><path d="M3 17C4 8 9 3 17 3c0 8-5 13-14 14z" fill={c} /><path d="M4 16L14 6" stroke="#fffdf8" strokeWidth="1.1" /></svg>
      );
  }
}

export function Pintas({ n }: { n: 1 | 2 | 3 }) {
  return (
    <span className="inline-flex gap-0.5" title={`Dificuldade: ${DIFICULDADES[n]}`} aria-label={`Dificuldade: ${DIFICULDADES[n]}`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`h-1.5 w-1.5 rotate-45 ${i <= n ? "bg-tinta" : "bg-linha"}`} />
      ))}
    </span>
  );
}

export function CartaCategoria({ categoria, compacta = false, className = "" }: { categoria: Categoria; compacta?: boolean; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-linha bg-papel shadow-[0_1px_0_#e3ddd0,0_12px_30px_-18px_rgba(19,32,42,.35)] ${compacta ? "p-4" : "p-5 sm:p-7"} ${className}`}>
      <div className="absolute left-3 top-3 flex flex-col items-center gap-1">
        <NaipeTema tema={categoria.tema} />
      </div>
      <div className="absolute bottom-3 right-3 rotate-180">
        <NaipeTema tema={categoria.tema} tamanho={14} />
      </div>
      <div className="px-6 text-center">
        <p className="mb-1 flex items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-suave">
          {TEMAS[categoria.tema].nome} <Pintas n={categoria.dificuldade} />
        </p>
        <h2 className={`font-display font-semibold leading-tight text-balance ${compacta ? "text-xl" : "text-2xl sm:text-3xl"}`}>{categoria.nome}</h2>
        {!compacta && <p className="mx-auto mt-2 max-w-md text-sm text-suave text-pretty">{categoria.regra}</p>}
      </div>
    </div>
  );
}
