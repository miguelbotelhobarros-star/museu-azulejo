// Marca do jogo: um azulejo com a estrela de oito pontas (motivo clássico de padrão)
// rodado como uma carta de jogar — «Achado», o jogo das palavras raras.
export function Simbolo({ tamanho = 36, className = "" }: { tamanho?: number; className?: string }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <g transform="rotate(-8 24 24)">
        <rect x="5" y="5" width="38" height="38" rx="4" fill="#137cc0" />
        <path d="M5 5h11a11 11 0 0 1-11 11zM43 5v11a11 11 0 0 1-11-11zM5 43V32a11 11 0 0 1 11 11zM43 43H32a11 11 0 0 1 11-11z" fill="#fffdf8" opacity=".95" />
        <path d="M24 10l4 8.3 8.7-3.7-3.7 8.7L41.3 27 33 28.7l3.7 8.7L28 33.7 24 42l-4-8.3-8.7 3.7 3.7-8.7L6.7 27 15 23.3l-3.7-8.7 8.7 3.7z" fill="#fffdf8" transform="translate(0 -2)" />
        <circle cx="24" cy="24.5" r="4.2" fill="#d6981c" />
      </g>
    </svg>
  );
}

export function Marca({ grande = false }: { grande?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Simbolo tamanho={grande ? 64 : 34} />
      <span className={`font-display font-semibold tracking-tight ${grande ? "text-6xl" : "text-2xl"}`} style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
        Achado
      </span>
    </span>
  );
}
