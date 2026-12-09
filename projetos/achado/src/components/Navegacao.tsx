"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Marca } from "./Marca";

const LIGACOES = [
  { href: "/daily/", rotulo: "Daily Dive" },
  { href: "/jogar/", rotulo: "Jogar" },
  { href: "/daily/arquivo/", rotulo: "Arquivo" },
  { href: "/estatisticas/", rotulo: "Estatísticas" },
  { href: "/regras/", rotulo: "Regras" },
];

export function Navegacao() {
  const caminho = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-linha/80 bg-cal/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2.5">
        <Link href="/" className="foco rounded" aria-label="Achado — página inicial">
          <Marca />
        </Link>
        <nav className="-mr-2 flex gap-1 overflow-x-auto text-sm" aria-label="Principal">
          {LIGACOES.map((l) => {
            const ativo = caminho === l.href || (l.href !== "/daily/" && caminho?.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`foco whitespace-nowrap rounded-full px-3 py-1.5 transition-colors ${ativo ? "bg-tinta text-papel" : "hover:bg-azul-claro"} ${l.href === "/daily/arquivo/" || l.href === "/regras/" || l.href === "/estatisticas/" ? "hidden sm:block" : ""}`}
              >
                {l.rotulo}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
